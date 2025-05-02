import { LightningElement, api } from 'lwc';

export default class OrderConfirmationMessageComponent extends LightningElement {
    @api orderData;

    get formattedCurrency() {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: this.orderData?.currencyCode || 'USD'
        });
    }

    get items() {
        return (this.orderData?.items || []).map(item => ({
            ...item,
            formattedPrice: this.formatPrice(item.itemSubtotal, this.orderData?.currencyCode)
        }));
    }

    formatPrice(amount, currencyCode = 'USD') {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currencyCode
        }).format(amount);
    }

    get subtotal() {
        return this.formatPrice(this.orderData?.orderSubtotal || 0, this.orderData?.currencyCode);
    }

    get shipping() {
        const shipping = this.orderData?.shippingCost || 0;
        return shipping === 0 ? 'Free' : this.formatPrice(shipping, this.orderData?.currencyCode);
    }

    get taxes() {
        return this.formatPrice(this.orderData?.taxes || 0, this.orderData?.currencyCode);
    }

    get total() {
        return this.formatPrice(this.orderData?.orderTotal || 0, this.orderData?.currencyCode);
    }

    get orderId() {
        return this.orderData?.orderId || '';
    }

    get totalItems() {
        return this.orderData?.items?.length || 0;
    }

    get deliveryMessage() {
        return this.orderData?.deliveryMessage || 'Your order is confirmed and will arrive soon.';
    }

    get deliveryInfo() {
        return this.orderData?.deliveryInfo || '';
    }

    get confirmationTitle() {
        return 'Order Confirmed!';
    }

    get footerMessage() {
        return 'Thanks for shopping with us.';
    }
}
