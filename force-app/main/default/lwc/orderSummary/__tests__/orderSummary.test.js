/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from 'lwc';
import OrderSummary from 'c/orderSummary';

const mockOrderData = {
    orderNumber: '12345',
    currencyCode: 'USD',
    orderLineItems: [
        { productName: 'Product A', quantity: 1, productSubtotal: 50.0, imageUrl: 'imgA.jpg' },
        { productName: 'Product B', quantity: 2, productSubtotal: 25.0, imageUrl: 'imgB.jpg' },
    ],
    orderSubtotal: 100.0,
    shippingTotal: 10.0,
    taxTotal: 8.0,
    orderTotal: 118.0,
    deliveryInfo: 'Expected delivery tomorrow.',
};

const mockOrderDataFreeShipping = {
    ...mockOrderData,
    shippingTotal: 0,
    orderTotal: 108.0,
};

describe('c-order-summary', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    /**
     * Creates and appends the c-order-confirmation-message to the DOM.
     * @param {object} [config] - Configuration object to assign to the component element.
     * @returns {Promise<HTMLElement>} A promise that resolves to the component element after it has rendered.
     */
    async function createComponent(config = {}) {
        const element = createElement('c-order-summary', {
            is: OrderSummary,
        });
        Object.assign(element, config);
        document.body.appendChild(element);
        await Promise.resolve();
        return element;
    }

    it('renders collapsed state by default with header content only', async () => {
        const element = await createComponent();

        // Header should always be visible
        const titleEl = element.shadowRoot.querySelector('.confirmation-title');
        expect(titleEl.textContent).toBe('c.Order_confirmationTitle');

        const deliveryMsgEl = element.shadowRoot.querySelector('.delivery-message');
        expect(deliveryMsgEl.textContent).toBe('c.Order_defaultDeliveryMessage');

        // Caret should show down arrow when collapsed
        const caretIcon = element.shadowRoot.querySelector('lightning-icon');
        expect(caretIcon.iconName).toBe('utility:chevrondown');

        // Order details should not be visible when collapsed
        const orderNoEl = element.shadowRoot.querySelector('.order-no-value');
        expect(orderNoEl).toBeNull();

        const totalItemsEl = element.shadowRoot.querySelector('.total-items-value');
        expect(totalItemsEl).toBeNull();

        const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
        expect(summaryValues.length).toBe(0);

        const productSummaryEls = element.shadowRoot.querySelectorAll('c-product-summary');
        expect(productSummaryEls.length).toBe(0);
    });

    it('renders correctly with provided orderData when expanded', async () => {
        const element = await createComponent({ orderDetails: mockOrderData });

        // Expand the component first
        const clickableEl = element.shadowRoot.querySelector('.clickable-row');
        clickableEl.click();
        await Promise.resolve();

        const titleEl = element.shadowRoot.querySelector('.confirmation-title');
        expect(titleEl.textContent).toBe('c.Order_confirmationTitle');

        const deliveryMsgEl = element.shadowRoot.querySelector('.delivery-message');
        expect(deliveryMsgEl.textContent).toBe(mockOrderData.deliveryInfo);

        // Caret should show up arrow when expanded
        const caretIcon = element.shadowRoot.querySelector('lightning-icon');
        expect(caretIcon.iconName).toBe('utility:chevronup');

        // Order info section was removed, so these elements should not exist
        const orderNoEl = element.shadowRoot.querySelector('.order-no-value');
        expect(orderNoEl).toBeNull();

        const totalItemsEl = element.shadowRoot.querySelector('.total-items-value');
        expect(totalItemsEl).toBeNull();

        const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
        expect(summaryValues[0].textContent).toBe('$100.00'); // Subtotal
        expect(summaryValues[1].textContent).toBe('$10.00'); // Shipping
        expect(summaryValues[2].textContent).toBe('$8.00'); // Taxes
        // Total row uses different classes now, so check it separately
        const totalEl = element.shadowRoot.querySelector('.summary-row.total span:last-child');
        expect(totalEl.textContent).toBe('$118.00'); // Total

        const productSummaryEls = element.shadowRoot.querySelectorAll('c-product-summary');
        expect(productSummaryEls.length).toBe(mockOrderData.orderLineItems.length);

        productSummaryEls.forEach((comp, index) => {
            expect(comp.item).toEqual({
                ...mockOrderData.orderLineItems[index],
                name: mockOrderData.orderLineItems[index].productName,
                itemSubtotal: mockOrderData.orderLineItems[index].productSubtotal,
                formattedPrice: `$${mockOrderData.orderLineItems[index].productSubtotal.toFixed(2)}`,
            });
        });
    });

    it('toggles expanded/collapsed state when clickable row is clicked', async () => {
        const element = await createComponent({ orderDetails: mockOrderData });
        const clickableEl = element.shadowRoot.querySelector('.clickable-row');

        // Should start collapsed - check caret direction and hidden content
        let caretIcon = element.shadowRoot.querySelector('lightning-icon');
        expect(caretIcon.iconName).toBe('utility:chevrondown');
        expect(element.shadowRoot.querySelector('.order-items')).toBeNull();

        // Click to expand
        clickableEl.click();
        await Promise.resolve();

        // Should be expanded - check caret direction and visible content
        caretIcon = element.shadowRoot.querySelector('lightning-icon');
        expect(caretIcon.iconName).toBe('utility:chevronup');
        expect(element.shadowRoot.querySelector('.order-items')).not.toBeNull();

        // Click to collapse again
        clickableEl.click();
        await Promise.resolve();

        // Should be collapsed again
        caretIcon = element.shadowRoot.querySelector('lightning-icon');
        expect(caretIcon.iconName).toBe('utility:chevrondown');
        expect(element.shadowRoot.querySelector('.order-items')).toBeNull();
    });

    it('displays "Free" for shipping when shippingCost is 0', async () => {
        const element = await createComponent({ orderDetails: mockOrderDataFreeShipping });

        // Expand to see summary values
        const clickableEl = element.shadowRoot.querySelector('.clickable-row');
        clickableEl.click();
        await Promise.resolve();

        // Wait an additional cycle for DOM updates
        await Promise.resolve();

        const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
        expect(summaryValues.length).toBeGreaterThan(1); // Ensure elements exist
        expect(summaryValues[1]).toBeDefined(); // Ensure shipping element exists
        expect(summaryValues[1].textContent).toBe('c.Order_freeShippingLabel'); // Shipping

        // Total uses different classes now
        const totalEl = element.shadowRoot.querySelector('.summary-row.total span:last-child');
        expect(totalEl).toBeDefined(); // Ensure total element exists
        expect(totalEl.textContent).toBe('$108.00'); // Total reflects free shipping
    });

    it('uses default currency (USD) if not provided in orderData', async () => {
        const dataWithoutCurrency = { ...mockOrderData };
        delete dataWithoutCurrency.currencyCode; // Remove currency code

        const element = await createComponent({ orderDetails: dataWithoutCurrency });

        // Expand to see total
        const clickableEl = element.shadowRoot.querySelector('.clickable-row');
        clickableEl.click();
        await Promise.resolve();

        // Wait an additional cycle for DOM updates
        await Promise.resolve();

        const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
        expect(summaryValues.length).toBe(3); // We now have 3 summary values (subtotal, shipping, taxes)

        // Total uses different classes now
        const totalEl = element.shadowRoot.querySelector('.summary-row.total span:last-child');
        expect(totalEl).toBeDefined(); // Ensure total element exists
        expect(totalEl.textContent).toBe('$118.00');
    });

    describe('Cart Summary behavior', () => {
        const mockCartData = {
            orderNumber: '12345',
            currencyCode: 'USD',
            orderLineItems: [
                { productName: 'Product A', quantity: 1, productSubtotal: 50.0, imageUrl: 'imgA.jpg' },
                { productName: 'Product B', quantity: 2, productSubtotal: 25.0, imageUrl: 'imgB.jpg' },
            ],
            orderSubtotal: 100.0,
            shippingTotal: 10.0,
            taxTotal: 8.0,
            orderTotal: 118.0,
            summaryInfo: 'Cart Summary Title',
            deliveryInfo: 'Cart Summary Title',
        };

        it('displays cart summary format when contentType is cartSummary', async () => {
            const element = await createComponent({
                contentType: 'cartSummary',
                orderDetails: mockCartData,
            });

            // Check that cart summary message is displayed
            const deliveryMsgEl = element.shadowRoot.querySelector('.delivery-message');
            expect(deliveryMsgEl).not.toBeNull();

            // Check for cart summary parts
            const cartTotalsElements = element.shadowRoot.querySelectorAll('.cart-totals');
            expect(cartTotalsElements.length).toBe(2); // Should have 2 bold elements (item count and total)
        });

        it('uses summaryInfo as confirmation title when contentType is cartSummary', async () => {
            const element = await createComponent({
                contentType: 'cartSummary',
                orderDetails: mockCartData,
            });

            const richTextEl = element.shadowRoot.querySelector('lightning-formatted-rich-text');
            expect(richTextEl).not.toBeNull();
            expect(richTextEl.value).toBe(mockCartData.summaryInfo);
        });

        it('applies cart-summary-title class when contentType is cartSummary', async () => {
            const element = await createComponent({
                contentType: 'cartSummary',
                orderDetails: mockCartData,
            });

            const titleEl = element.shadowRoot.querySelector('.confirmation-title');
            expect(titleEl.classList.contains('cart-summary-title')).toBe(true);
        });

        it('does not apply cart-summary-title class when contentType is not cartSummary', async () => {
            const element = await createComponent({
                contentType: 'orderSummary',
                orderDetails: mockCartData,
            });

            const titleEl = element.shadowRoot.querySelector('.confirmation-title');
            expect(titleEl.classList.contains('cart-summary-title')).toBe(false);
        });

        it('displays regular delivery message when contentType is not cartSummary', async () => {
            const element = await createComponent({
                contentType: 'orderSummary',
                orderDetails: mockCartData,
            });

            const deliveryMsgEl = element.shadowRoot.querySelector('.delivery-message');
            expect(deliveryMsgEl.textContent).toBe(mockCartData.deliveryInfo);

            // Should not have cart-totals elements
            const cartTotalsElements = element.shadowRoot.querySelectorAll('.cart-totals');
            expect(cartTotalsElements.length).toBe(0);
        });

        it('uses default confirmation title when contentType is not cartSummary', async () => {
            const element = await createComponent({
                contentType: 'orderSummary',
                orderDetails: mockCartData,
            });

            const titleEl = element.shadowRoot.querySelector('.confirmation-title');
            expect(titleEl.textContent).toBe('c.Order_confirmationTitle');
        });
    });

    describe('Conditional display logic', () => {
        const mockDataWithPromotionsAndDiscounts = {
            taxTotal: 98.3,
            status: 'created',
            shippingTotal: 15.99,
            shippingDiscount: 10.0,
            promotionsAmount: 25.0,
            orderTotal: 2064.21,
            orderSubtotal: 1949.92,
            orderNumber: '00000601',
            orderLineItems: [
                {
                    variationValues: {},
                    standardPrice: 1199.97,
                    quantity: 1,
                    productSubtotal: 1199.97,
                    productName: 'Sony Playstation 3 Game Console',
                    productId: 'sony-ps3-consoleM',
                    imageUrl: 'https://example.com/image.jpg',
                },
            ],
            deliveryInfo: 'Order received within 7-10 business days',
            currencyCode: 'USD',
        };

        const mockDataNoPromotionsOrDiscounts = {
            ...mockDataWithPromotionsAndDiscounts,
            shippingDiscount: 0,
            promotionsAmount: 0,
        };

        const mockDataWithTBDValues = {
            ...mockDataWithPromotionsAndDiscounts,
            taxTotal: null,
            shippingTotal: undefined,
            shippingDiscount: 0,
            promotionsAmount: 0,
        };

        it('displays promotions row when promotions amount is greater than 0', async () => {
            const element = await createComponent({ orderDetails: mockDataWithPromotionsAndDiscounts });

            // Expand to see summary values
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Check that promotions row is displayed
            const promotionsLabels = element.shadowRoot.querySelectorAll('.summary-label');
            const promotionsValues = element.shadowRoot.querySelectorAll('.summary-value');

            const promotionsLabelFound = Array.from(promotionsLabels).some(
                (label) => label.textContent === 'c.Order_promotionsLabel'
            );
            const promotionsValueFound = Array.from(promotionsValues).some((value) => value.textContent === '-$25.00');

            expect(promotionsLabelFound).toBe(true);
            expect(promotionsValueFound).toBe(true);
        });

        it('hides promotions row when promotions amount is 0', async () => {
            const element = await createComponent({ orderDetails: mockDataNoPromotionsOrDiscounts });

            // Expand to see summary values
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Check that promotions row is not displayed
            const promotionsLabels = element.shadowRoot.querySelectorAll('.summary-label');

            const promotionsLabelFound = Array.from(promotionsLabels).some(
                (label) => label.textContent === 'c.Order_promotionsLabel'
            );

            expect(promotionsLabelFound).toBe(false);
        });

        it('displays shipping discount row when shipping discount amount is greater than 0', async () => {
            const element = await createComponent({ orderDetails: mockDataWithPromotionsAndDiscounts });

            // Expand to see summary values
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Check that shipping discount row is displayed
            const shippingDiscountLabels = element.shadowRoot.querySelectorAll('.summary-label');
            const shippingDiscountValues = element.shadowRoot.querySelectorAll('.summary-value');

            const shippingDiscountLabelFound = Array.from(shippingDiscountLabels).some(
                (label) => label.textContent === 'c.Order_shippingDiscountLabel'
            );
            const shippingDiscountValueFound = Array.from(shippingDiscountValues).some(
                (value) => value.textContent === '-$10.00'
            );

            expect(shippingDiscountLabelFound).toBe(true);
            expect(shippingDiscountValueFound).toBe(true);
        });

        it('hides shipping discount row when shipping discount amount is 0', async () => {
            const element = await createComponent({ orderDetails: mockDataNoPromotionsOrDiscounts });

            // Expand to see summary values
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Check that shipping discount row is not displayed
            const shippingDiscountLabels = element.shadowRoot.querySelectorAll('.summary-label');

            const shippingDiscountLabelFound = Array.from(shippingDiscountLabels).some(
                (label) => label.textContent === 'c.Order_shippingDiscountLabel'
            );

            expect(shippingDiscountLabelFound).toBe(false);
        });

        it('displays "TBD" for taxes when taxTotal is null or undefined', async () => {
            const element = await createComponent({ orderDetails: mockDataWithTBDValues });

            // Expand to see summary values
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Check that taxes shows TBD
            const taxesLabels = element.shadowRoot.querySelectorAll('.summary-label');
            const taxesValues = element.shadowRoot.querySelectorAll('.summary-value');

            const taxesLabelIndex = Array.from(taxesLabels).findIndex(
                (label) => label.textContent === 'c.Order_taxesLabel'
            );

            expect(taxesLabelIndex).toBeGreaterThan(-1);
            expect(taxesValues[taxesLabelIndex].textContent).toBe('c.Order_tbdLabel');
        });

        it('displays "TBD" for shipping when shippingTotal is null or undefined', async () => {
            const element = await createComponent({ orderDetails: mockDataWithTBDValues });

            // Expand to see summary values
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Check that shipping shows TBD
            const shippingLabels = element.shadowRoot.querySelectorAll('.summary-label');
            const shippingValues = element.shadowRoot.querySelectorAll('.summary-value');

            const shippingLabelIndex = Array.from(shippingLabels).findIndex(
                (label) => label.textContent === 'c.Order_shippingLabel'
            );

            expect(shippingLabelIndex).toBeGreaterThan(-1);
            expect(shippingValues[shippingLabelIndex].textContent).toBe('c.Order_tbdLabel');
        });

        it('displays correct order summary structure with all conditional elements', async () => {
            const element = await createComponent({ orderDetails: mockDataWithPromotionsAndDiscounts });

            // Expand to see summary values
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Check the order of summary rows
            const summaryLabels = element.shadowRoot.querySelectorAll('.summary-label');
            const expectedOrder = [
                'c.Order_subtotalLabel',
                'c.Order_promotionsLabel',
                'c.Order_shippingLabel',
                'c.Order_shippingDiscountLabel',
                'c.Order_taxesLabel',
            ];

            expectedOrder.forEach((expectedLabel, index) => {
                expect(summaryLabels[index].textContent).toBe(expectedLabel);
            });

            // Check that total is displayed separately
            const totalRow = element.shadowRoot.querySelector('.summary-row.total');
            expect(totalRow).not.toBeNull();

            const totalLabel = totalRow.querySelector('span:first-child');
            expect(totalLabel.textContent).toBe('c.Order_totalLabel');
        });

        it('displays minimal summary structure when no promotions or discounts', async () => {
            const element = await createComponent({ orderDetails: mockDataNoPromotionsOrDiscounts });

            // Expand to see summary values
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Check the order of summary rows (should exclude promotions and shipping discount)
            const summaryLabels = element.shadowRoot.querySelectorAll('.summary-label');
            const expectedOrder = ['c.Order_subtotalLabel', 'c.Order_shippingLabel', 'c.Order_taxesLabel'];

            expectedOrder.forEach((expectedLabel, index) => {
                expect(summaryLabels[index].textContent).toBe(expectedLabel);
            });

            // Verify promotions and shipping discount rows are not present
            const allLabels = Array.from(summaryLabels).map((label) => label.textContent);
            expect(allLabels).not.toContain('c.Order_promotionsLabel');
            expect(allLabels).not.toContain('c.Order_shippingDiscountLabel');
        });
    });
});
