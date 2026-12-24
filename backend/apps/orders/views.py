from rest_framework import generics, permissions, parsers, views
from rest_framework.response import Response
from django.conf import settings
from django.core.mail import send_mail
from django.contrib.auth import get_user_model
from .models import Order
from .serializers import OrderSerializer, OrderListSerializer, OrderStatusSerializer

class OrderCreateView(generics.CreateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [permissions.AllowAny]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        payment_receipt = self.request.FILES.get('payment_receipt')

        # Guest checkout never creates a hidden account. If the email already
        # belongs to a registered customer, attach the order to that record so
        # the admin dashboard shows the complete customer history. If not, the
        # order is stored as a guest order and linked automatically if the
        # customer registers later with the same email.
        if not user:
            email = (serializer.validated_data.get('customer_email') or '').strip().lower()
            if email:
                User = get_user_model()
                user = User.objects.filter(email__iexact=email).first()

        order = serializer.save(user=user, payment_receipt=payment_receipt)

        if user:
            self._sync_customer_record(user, order)

        import threading
        request = self.request
        threading.Thread(target=self._send_notifications, args=(order, request), daemon=True).start()

    def _sync_customer_record(self, user, order):
        """Keep the customer's saved profile/address up to date after checkout."""
        changed = []

        name = (order.customer_name or '').strip()
        if name and not user.first_name:
            first, _, last = name.partition(' ')
            user.first_name = first[:150]
            changed.append('first_name')
            if last and not user.last_name:
                user.last_name = last[:150]
                changed.append('last_name')

        if order.customer_phone and not user.phone:
            user.phone = order.customer_phone[:20]
            changed.append('phone')
        if order.customer_whatsapp and not user.whatsapp:
            user.whatsapp = order.customer_whatsapp[:20]
            changed.append('whatsapp')
        if order.shipping_address and user.address != order.shipping_address:
            user.address = order.shipping_address
            changed.append('address')
        if order.city and user.city != order.city:
            user.city = order.city
            changed.append('city')

        if changed:
            user.save(update_fields=changed)

    def _send_notifications(self, order, request):
        from django.db import close_old_connections
        close_old_connections()
        items_lines = []
        for item in order.items.all():
            img_url = ''
            if item.product_image:
                img_url = f'  Image: {item.product_image}'
            items_lines.append(
                f'  - {item.product_name} x{item.quantity} = PKR {item.price}'
                f'{img_url}'
                f'  Size: {item.size} | Color: {item.color}'
            )
        items_text = '\n'.join(items_lines)

        payment_info = ''
        if order.payment_method != 'cod':
            payment_info = f'\nPayment: {order.get_payment_method_display()}\nAdvance Amount: PKR {order.advance_amount}'
            if order.payment_receipt:
                receipt_url = request.build_absolute_uri(order.payment_receipt.url)
                payment_info += f'\nReceipt: {receipt_url}'

        admin_msg = (
            f'🛒 NEW ORDER #{order.order_id}\n'
            f'{"="*40}\n'
            f'Customer: {order.customer_name}\n'
            f'Phone: {order.customer_phone}\n'
            f'WhatsApp: {order.customer_whatsapp or "N/A"}\n'
            f'Email: {order.customer_email}\n'
            f'Address: {order.shipping_address}\n'
            f'City: {order.city}\n'
            f'Total: PKR {order.total}'
            f'{payment_info}\n'
            f'{"="*40}\n'
            f'Items:\n{items_text}'
        )

        # Email to admin
        try:
            send_mail(
                f'🛒 New Order #{order.order_id} - PKR {order.total}',
                admin_msg,
                settings.DEFAULT_FROM_EMAIL,
                [settings.ADMIN_EMAIL],
                fail_silently=True,
            )
        except Exception:
            pass

        # Customer confirmation email
        try:
            customer_msg = (
                f'Dear {order.customer_name},\n\n'
                f'Thank you for your order!\n\n'
                f'Order ID: {order.order_id}\n'
                f'Total: PKR {order.total}\n'
                f'Payment: {order.get_payment_method_display()}\n'
                f'\nPlease send 50% advance payment (PKR {order.advance_amount}) '
                f'to the account shown on our website and upload the receipt.\n'
                f'Remaining PKR {order.advance_amount} will be collected on delivery.\n\n'
                f'We will verify your payment within 24 hours.\n\n'
                f"HR,S HUB"
            )

            send_mail(
                f'Order Confirmation - {order.order_id}',
                customer_msg,
                settings.DEFAULT_FROM_EMAIL,
                [order.customer_email],
                fail_silently=True,
            )
        except Exception:
            pass

class OrderTrackView(generics.RetrieveAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'order_id'

class PaymentAccountsView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response(settings.PAYMENT_ACCOUNTS)


class TikTokEventView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        from .tiktok import send_tiktok_event

        event_name = request.data.get('event', 'ViewContent')
        payload = request.data.get('payload', {})
        result = send_tiktok_event(event_name, payload, request)

        if result and result.get('status_code') == 200:
            return Response({'status': 'ok', 'tiktok_response': result}, status=200)
        return Response({'status': 'sent', 'tiktok_response': result}, status=200)
