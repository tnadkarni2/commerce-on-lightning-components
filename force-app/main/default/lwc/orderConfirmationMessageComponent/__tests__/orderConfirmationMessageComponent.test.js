/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from 'lwc';
import OrderConfirmationMessageComponent from 'c/orderConfirmationMessageComponent';

const mockOrderData = {
    orderId: '12345',
    currencyCode: 'USD',
    items: [
        { name: 'Product A', quantity: 1, itemSubtotal: 50.0, imageUrl: 'imgA.jpg' },
        { name: 'Product B', quantity: 2, itemSubtotal: 25.0, imageUrl: 'imgB.jpg' },
    ],
    orderSubtotal: 100.0,
    shippingCost: 10.0,
    taxes: 8.0,
    orderTotal: 118.0,
    deliveryMessage: 'Expected delivery tomorrow.',
};

const mockOrderDataFreeShipping = {
    ...mockOrderData,
    shippingCost: 0,
    orderTotal: 108.0,
};

describe('c-order-confirmation-message-component', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    /**
     * Creates and appends the c-order-confirmation-message-component to the DOM.
     * @param {object} [config] - Configuration object to assign to the component element.
     * @returns {Promise<HTMLElement>} A promise that resolves to the component element after it has rendered.
     */
    async function createComponent(config = {}) {
        const element = createElement('c-order-confirmation-message-component', {
            is: OrderConfirmationMessageComponent,
        });
        Object.assign(element, config);
        document.body.appendChild(element);
        await Promise.resolve();
        return element;
    }

    it('renders default messages when no orderData is provided', async () => {
        const element = await createComponent();

        const titleEl = element.shadowRoot.querySelector('.confirmation-title');
        expect(titleEl.textContent).toBe('Order Confirmed!');

        const deliveryMsgEl = element.shadowRoot.querySelector('.delivery-message');
        expect(deliveryMsgEl.textContent).toBe('Your order is confirmed and will arrive soon.');

        const orderNoEl = element.shadowRoot.querySelector('.order-no-value');
        expect(orderNoEl.textContent).toBe('');

        const totalItemsEl = element.shadowRoot.querySelector('.total-items-value');
        expect(totalItemsEl.textContent).toBe('0');

        const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
        expect(summaryValues[0].textContent).toBe('$0.00'); // Subtotal
        expect(summaryValues[1].textContent).toBe('Free'); // Shipping
        expect(summaryValues[2].textContent).toBe('$0.00'); // Taxes
        expect(summaryValues[3].textContent).toBe('$0.00'); // Total

        const footerMsgEl = element.shadowRoot.querySelector('.footer-message');
        expect(footerMsgEl.textContent).toBe('Thanks for shopping with us.');

        const productSummaryEls = element.shadowRoot.querySelectorAll('c-product-summary-component');
        expect(productSummaryEls.length).toBe(0); // No items
    });

    it('renders correctly with provided orderData', async () => {
        const element = await createComponent({ orderData: mockOrderData });

        const titleEl = element.shadowRoot.querySelector('.confirmation-title');
        expect(titleEl.textContent).toBe('Order Confirmed!'); // Stays the same

        const deliveryMsgEl = element.shadowRoot.querySelector('.delivery-message');
        expect(deliveryMsgEl.textContent).toBe(mockOrderData.deliveryMessage);

        const orderNoEl = element.shadowRoot.querySelector('.order-no-value');
        expect(orderNoEl.textContent).toBe(mockOrderData.orderId);

        const totalItemsEl = element.shadowRoot.querySelector('.total-items-value');
        expect(totalItemsEl.textContent).toBe(String(mockOrderData.items.length));

        const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
        expect(summaryValues[0].textContent).toBe('$100.00'); // Subtotal
        expect(summaryValues[1].textContent).toBe('$10.00'); // Shipping
        expect(summaryValues[2].textContent).toBe('$8.00'); // Taxes
        expect(summaryValues[3].textContent).toBe('$118.00'); // Total

        const footerMsgEl = element.shadowRoot.querySelector('.footer-message');
        expect(footerMsgEl.textContent).toBe('Thanks for shopping with us.'); // Stays the same

        const productSummaryEls = element.shadowRoot.querySelectorAll('c-product-summary-component');
        expect(productSummaryEls.length).toBe(mockOrderData.items.length);

        productSummaryEls.forEach((comp, index) => {
            expect(comp.item).toEqual({
                ...mockOrderData.items[index],
                formattedPrice: `$${mockOrderData.items[index].itemSubtotal.toFixed(2)}`,
            });
        });
    });

    it('displays "Free" for shipping when shippingCost is 0', async () => {
        const element = await createComponent({ orderData: mockOrderDataFreeShipping });

        const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
        expect(summaryValues[1].textContent).toBe('Free'); // Shipping
        expect(summaryValues[3].textContent).toBe('$108.00'); // Total reflects free shipping
    });

    it('uses default currency (USD) if not provided in orderData', async () => {
        const dataWithoutCurrency = { ...mockOrderData };
        delete dataWithoutCurrency.currencyCode; // Remove currency code

        const element = await createComponent({ orderData: dataWithoutCurrency });

        const totalEl = element.shadowRoot.querySelectorAll('.summary-value')[3];
        expect(totalEl.textContent).toBe('$118.00');
    });
});
