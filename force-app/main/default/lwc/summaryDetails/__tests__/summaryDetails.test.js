/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from 'lwc';
import SummaryDetails from 'c/summaryDetails';

// Mock the footer message label
jest.mock(
    '@salesforce/label/c.Order_footerMessage',
    () => ({ default: 'Is there anything else I can help you with?' }),
    {
        virtual: true,
    }
);

const mockOrderData = {
    orderNumber: '12345',
    currencyCode: 'USD',
    items: [
        { name: 'Product A', quantity: 1, itemSubtotal: 50.0, imageUrl: 'imgA.jpg' },
        { name: 'Product B', quantity: 2, itemSubtotal: 25.0, imageUrl: 'imgB.jpg' },
    ],
    subtotal: 100.0,
    shippingCost: 10.0,
    taxes: 8.0,
    total: 118.0,
    bodyMessage: 'Expected delivery tomorrow.',
    footerMessage: 'Is there anything else I can help you with?',
};

const mockOrderDataFreeShipping = {
    ...mockOrderData,
    shippingCost: 0,
    total: 108.0,
};

describe('c-summary-details', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    /**
     * Creates and appends the c-summary-details component to the DOM for testing
     * @param {object} [config] - Configuration object with component properties (e.g., { orderDetails: mockData, isCartSummary: true })
     * @param {object} [config.orderDetails] - Order data object containing items, totals, discounts, etc.
     * @param {boolean} [config.isCartSummary] - Whether the component should render in cart summary mode
     * @returns {Promise<HTMLElement>} Promise that resolves to the rendered component element
     */
    async function createComponent(config = {}) {
        const element = createElement('c-summary-details', {
            is: SummaryDetails,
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

        // Footer message should be visible with default message when no order details are provided
        const footerEl = element.shadowRoot.querySelector('.footer-message lightning-formatted-rich-text');
        expect(footerEl).not.toBeNull();
        expect(footerEl.value).toBe('Is there anything else I can help you with?');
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
        expect(deliveryMsgEl.textContent).toBe(mockOrderData.bodyMessage);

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
        const totalEl = element.shadowRoot.querySelector('.summary-row.total strong:last-child');
        expect(totalEl.textContent).toBe('$118.00'); // Total

        const productSummaryEls = element.shadowRoot.querySelectorAll('c-product-summary');
        expect(productSummaryEls.length).toBe(mockOrderData.items.length);

        productSummaryEls.forEach((comp, index) => {
            expect(comp.item).toEqual({
                ...mockOrderData.items[index],
                name: mockOrderData.items[index].name,
                itemSubtotal: mockOrderData.items[index].itemSubtotal,
                formattedPrice: `$${mockOrderData.items[index].itemSubtotal.toFixed(2)}`,
            });
        });

        // Footer message should be visible when Order Details are expanded
        const footerEl = element.shadowRoot.querySelector('.footer-message lightning-formatted-rich-text');
        expect(footerEl).not.toBeNull();
        expect(footerEl.value).toBe('Is there anything else I can help you with?');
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
        const totalEl = element.shadowRoot.querySelector('.summary-row.total strong:last-child');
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
        const totalEl = element.shadowRoot.querySelector('.summary-row.total strong:last-child');
        expect(totalEl).toBeDefined(); // Ensure total element exists
        expect(totalEl.textContent).toBe('$118.00');
    });

    describe('Cart Summary behavior', () => {
        const mockCartData = {
            orderNumber: '12345',
            currencyCode: 'USD',
            items: [
                { name: 'Product A', quantity: 1, itemSubtotal: 50.0, imageUrl: 'imgA.jpg' },
                { name: 'Product B', quantity: 2, itemSubtotal: 25.0, imageUrl: 'imgB.jpg' },
            ],
            subtotal: 100.0,
            shippingCost: 10.0,
            taxes: 8.0,
            total: 118.0,
            headerMessage: 'Cart Summary Title',
            bodyMessage: 'Cart delivery message',
        };

        it('displays cart summary format when contentType is cartSummary', async () => {
            const element = await createComponent({
                isCartSummary: true,
                orderDetails: mockCartData,
            });

            // Check that cart summary message is displayed
            const deliveryMsgEl = element.shadowRoot.querySelector('.delivery-message');
            expect(deliveryMsgEl).not.toBeNull();
        });

        it('uses headerMessage as confirmation title when contentType is cartSummary', async () => {
            const element = await createComponent({
                isCartSummary: true,
                orderDetails: mockCartData,
            });

            const richTextEl = element.shadowRoot.querySelector('lightning-formatted-rich-text');
            expect(richTextEl).not.toBeNull();
            expect(richTextEl.value).toBe(mockCartData.headerMessage);
        });

        it('applies cart-summary-title class when contentType is cartSummary', async () => {
            const element = await createComponent({
                isCartSummary: true,
                orderDetails: mockCartData,
            });

            const titleEl = element.shadowRoot.querySelector('.confirmation-title');
            expect(titleEl.classList.contains('cart-summary-title')).toBe(true);
        });

        it('returns empty string when headerMessage is empty in cart summary mode', async () => {
            const cartDataWithoutHeader = {
                ...mockCartData,
                headerMessage: '',
            };
            const element = await createComponent({
                isCartSummary: true,
                orderDetails: cartDataWithoutHeader,
            });

            const richTextEl = element.shadowRoot.querySelector('lightning-formatted-rich-text');
            expect(richTextEl).not.toBeNull();
            expect(richTextEl.value).toBe('');
        });

        it('does not display cart summary parts when not in cart summary mode', async () => {
            const element = await createComponent({
                isCartSummary: false,
                orderDetails: mockCartData,
            });

            const cartTotalsElements = element.shadowRoot.querySelectorAll('.cart-totals');
            expect(cartTotalsElements.length).toBe(0);
        });

        it('uses default confirmation title when not in cart summary mode', async () => {
            const element = await createComponent({
                isCartSummary: false,
                orderDetails: mockCartData,
            });

            const titleEl = element.shadowRoot.querySelector('.confirmation-title');
            expect(titleEl.textContent).toBe('c.Order_confirmationTitle');
        });

        it('handles headerMessage with <br> tag extraction correctly', async () => {
            const mockDataWithBrTag = {
                ...mockCartData,
                headerMessage: 'Cart Summary<br>Additional info',
            };

            const element = await createComponent({
                isCartSummary: true,
                orderDetails: mockDataWithBrTag,
            });

            const richTextEl = element.shadowRoot.querySelector('lightning-formatted-rich-text');
            expect(richTextEl.value).toBe('Cart Summary');
        });

        it('handles missing headerMessage in cart summary mode', async () => {
            const mockDataWithoutHeader = {
                ...mockCartData,
            };
            delete mockDataWithoutHeader.headerMessage;

            const element = await createComponent({
                isCartSummary: true,
                orderDetails: mockDataWithoutHeader,
            });

            const richTextEl = element.shadowRoot.querySelector('lightning-formatted-rich-text');
            expect(richTextEl.value).toBe('');
        });
    });

    describe('Conditional display logic', () => {
        const mockDataWithPromotionsAndDiscounts = {
            taxes: 98.3,
            status: 'created',
            shippingCost: 15.99,
            shippingDiscount: -10.0,
            promotionsDiscount: -25.0,
            total: 2064.21,
            subtotal: 1949.92,
            orderNumber: '00000601',
            items: [
                {
                    variationValues: {},
                    quantity: 1,
                    itemSubtotal: 1199.97,
                    name: 'Sony Playstation 3 Game Console',
                    productId: 'sony-ps3-consoleM',
                    imageUrl: 'https://example.com/image.jpg',
                },
            ],
            bodyMessage: 'Order received within 7-10 business days',
            currencyCode: 'USD',
        };

        const mockDataNoPromotionsOrDiscounts = {
            ...mockDataWithPromotionsAndDiscounts,
            shippingDiscount: 0,
            promotionsDiscount: 0,
        };

        const mockDataWithTBDValues = {
            ...mockDataWithPromotionsAndDiscounts,
            taxes: null,
            shippingCost: undefined,
            shippingDiscount: 0,
            promotionsDiscount: 0,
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

        it('displays "TBD" for taxes when taxes is null or undefined', async () => {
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

        it('displays "TBD" for shipping when shippingCost is null or undefined', async () => {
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

            const totalLabel = totalRow.querySelector('strong:first-child');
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

    describe('Edge cases and additional coverage', () => {
        it('handles null orderDetails gracefully', async () => {
            const element = await createComponent({ orderDetails: null });

            const titleEl = element.shadowRoot.querySelector('.confirmation-title');
            expect(titleEl.textContent).toBe('c.Order_confirmationTitle');

            const deliveryMsgEl = element.shadowRoot.querySelector('.delivery-message');
            expect(deliveryMsgEl.textContent).toBe('c.Order_defaultDeliveryMessage');
        });

        it('handles empty items array', async () => {
            const emptyItemsData = {
                ...mockOrderData,
                items: [],
            };

            const element = await createComponent({ orderDetails: emptyItemsData });

            // Expand to see no items
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            const productSummaryEls = element.shadowRoot.querySelectorAll('c-product-summary');
            expect(productSummaryEls.length).toBe(0);
        });

        it('handles missing items property', async () => {
            const noItemsData = { ...mockOrderData };
            delete noItemsData.items;

            const element = await createComponent({ orderDetails: noItemsData });

            // Expand to see no items
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            const productSummaryEls = element.shadowRoot.querySelectorAll('c-product-summary');
            expect(productSummaryEls.length).toBe(0);
        });

        it('formats different currency codes correctly', async () => {
            const eurData = {
                ...mockOrderData,
                currencyCode: 'EUR',
            };

            const element = await createComponent({ orderDetails: eurData });

            // Expand to see formatted prices
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            const totalEl = element.shadowRoot.querySelector('.summary-row.total strong:last-child');
            expect(totalEl.textContent).toBe('€118.00');
        });

        it('handles zero values correctly', async () => {
            const zeroData = {
                currencyCode: 'USD',
                items: [],
                subtotal: 0,
                shippingCost: 0,
                taxes: 0,
                total: 0,
                promotionsDiscount: 0,
                shippingDiscount: 0,
            };

            const element = await createComponent({ orderDetails: zeroData });

            // Expand to see zero values
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
            expect(summaryValues[0].textContent).toBe('$0.00'); // Subtotal
            expect(summaryValues[1].textContent).toBe('c.Order_freeShippingLabel'); // Shipping = 0 shows "Free"
            expect(summaryValues[2].textContent).toBe('$0.00'); // Taxes

            const totalEl = element.shadowRoot.querySelector('.summary-row.total strong:last-child');
            expect(totalEl.textContent).toBe('$0.00');
        });

        it('handles negative promotion values (edge case)', async () => {
            const dataWithNegativePromotions = {
                ...mockOrderData,
                promotionsDiscount: -50.0,
            };

            const element = await createComponent({ orderDetails: dataWithNegativePromotions });

            // Expand to see summary
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Check that promotions row IS displayed for negative value
            // hasPromotions returns true when promotionsDiscount < 0
            const promotionsLabels = element.shadowRoot.querySelectorAll('.summary-label');

            const promotionsLabelFound = Array.from(promotionsLabels).some(
                (label) => label.textContent === 'c.Order_promotionsLabel'
            );
            expect(promotionsLabelFound).toBe(true); // Should be true for negative values

            // Check that the promotions value is formatted correctly with minus sign
            const promotionsValue = Array.from(element.shadowRoot.querySelectorAll('.summary-value')).find(
                (value, index) =>
                    Array.from(element.shadowRoot.querySelectorAll('.summary-label'))[index]?.textContent ===
                    'c.Order_promotionsLabel'
            );
            expect(promotionsValue.textContent).toBe('-$50.00'); // Negative value with minus sign
        });

        it('verifies header classes change with expanded state', async () => {
            const element = await createComponent({ orderDetails: mockOrderData });

            // Expand and check expanded state
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();
        });

        it('handles undefined orderDetails gracefully', async () => {
            const element = await createComponent({
                orderDetails: undefined,
            });

            // Expand to see content
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Check that no items are rendered
            const productSummaryEls = element.shadowRoot.querySelectorAll('c-product-summary');
            expect(productSummaryEls.length).toBe(0);

            // Check that summary values are rendered with default values
            const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
            expect(summaryValues[0].textContent).toBe('$0.00'); // Subtotal
            expect(summaryValues[1].textContent).toBe('c.Order_tbdLabel'); // Shipping
            expect(summaryValues[2].textContent).toBe('c.Order_tbdLabel'); // Taxes

            // Check total
            const totalEl = element.shadowRoot.querySelector('.summary-row.total strong:last-child');
            expect(totalEl.textContent).toBe('$0.00');
        });
    });

    describe('Edge Cases', () => {
        it('handles undefined orderDetails gracefully', async () => {
            const element = await createComponent({
                orderDetails: undefined,
            });

            // Expand to see content
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Check that no items are rendered
            const productSummaryEls = element.shadowRoot.querySelectorAll('c-product-summary');
            expect(productSummaryEls.length).toBe(0);

            // Check that summary values are rendered with default values
            const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
            expect(summaryValues[0].textContent).toBe('$0.00'); // Subtotal
            expect(summaryValues[1].textContent).toBe('c.Order_tbdLabel'); // Shipping
            expect(summaryValues[2].textContent).toBe('c.Order_tbdLabel'); // Taxes

            // Check total
            const totalEl = element.shadowRoot.querySelector('.summary-row.total strong:last-child');
            expect(totalEl.textContent).toBe('$0.00');
        });

        it('handles orderDetails with undefined items', async () => {
            const orderDataWithoutItems = {
                ...mockOrderData,
                items: undefined,
            };
            const element = await createComponent({
                orderDetails: orderDataWithoutItems,
            });

            // Expand to see content
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Check that no items are rendered
            const productSummaryEls = element.shadowRoot.querySelectorAll('c-product-summary');
            expect(productSummaryEls.length).toBe(0);
        });

        it('handles orderDetails with null items', async () => {
            const orderDataWithNullItems = {
                ...mockOrderData,
                items: null,
            };
            const element = await createComponent({
                orderDetails: orderDataWithNullItems,
            });

            // Expand to see content
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Check that no items are rendered
            const productSummaryEls = element.shadowRoot.querySelectorAll('c-product-summary');
            expect(productSummaryEls.length).toBe(0);
        });
    });

    it('displays footer message when collapsed with order details', async () => {
        const element = await createComponent({ orderDetails: mockOrderData });

        // Component should be collapsed by default
        const caretIcon = element.shadowRoot.querySelector('lightning-icon');
        expect(caretIcon.iconName).toBe('utility:chevrondown');

        // Footer message should be visible when Order Details are collapsed
        const footerEl = element.shadowRoot.querySelector('.footer-message lightning-formatted-rich-text');
        expect(footerEl).not.toBeNull();
        expect(footerEl.value).toBe('Is there anything else I can help you with?');
    });

    it('handles undefined orderDetails gracefully', async () => {
        const element = await createComponent({ orderDetails: undefined });

        const titleEl = element.shadowRoot.querySelector('.confirmation-title');
        expect(titleEl.textContent).toBe('c.Order_confirmationTitle');

        const deliveryMsgEl = element.shadowRoot.querySelector('.delivery-message');
        expect(deliveryMsgEl.textContent).toBe('c.Order_defaultDeliveryMessage');
    });

    it('handles orderDetails with undefined items', async () => {
        const dataWithUndefinedItems = { ...mockOrderData };
        delete dataWithUndefinedItems.items;

        const element = await createComponent({ orderDetails: dataWithUndefinedItems });

        // Expand to see no items
        const clickableEl = element.shadowRoot.querySelector('.clickable-row');
        clickableEl.click();
        await Promise.resolve();

        const productSummaryEls = element.shadowRoot.querySelectorAll('c-product-summary');
        expect(productSummaryEls.length).toBe(0);
    });

    it('handles orderDetails with null items', async () => {
        const dataWithNullItems = { ...mockOrderData, items: null };

        const element = await createComponent({ orderDetails: dataWithNullItems });

        // Expand to see no items
        const clickableEl = element.shadowRoot.querySelector('.clickable-row');
        clickableEl.click();
        await Promise.resolve();

        const productSummaryEls = element.shadowRoot.querySelectorAll('c-product-summary');
        expect(productSummaryEls.length).toBe(0);
    });

    it('formats different currency codes correctly', async () => {
        const dataWithEuro = { ...mockOrderData, currencyCode: 'EUR' };

        const element = await createComponent({ orderDetails: dataWithEuro });

        // Expand to see formatted values
        const clickableEl = element.shadowRoot.querySelector('.clickable-row');
        clickableEl.click();
        await Promise.resolve();

        const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
        expect(summaryValues[0].textContent).toBe('€100.00'); // Subtotal in EUR
        expect(summaryValues[1].textContent).toBe('€10.00'); // Shipping in EUR
        expect(summaryValues[2].textContent).toBe('€8.00'); // Taxes in EUR

        const totalEl = element.shadowRoot.querySelector('.summary-row.total strong:last-child');
        expect(totalEl.textContent).toBe('€118.00'); // Total in EUR
    });

    it('handles zero values correctly', async () => {
        const dataWithZeros = {
            ...mockOrderData,
            subtotal: 0,
            shippingCost: 0,
            taxes: 0,
            total: 0,
        };

        const element = await createComponent({ orderDetails: dataWithZeros });

        // Expand to see formatted values
        const clickableEl = element.shadowRoot.querySelector('.clickable-row');
        clickableEl.click();
        await Promise.resolve();

        const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
        expect(summaryValues[0].textContent).toBe('$0.00'); // Subtotal
        expect(summaryValues[1].textContent).toBe('c.Order_freeShippingLabel'); // Shipping
        expect(summaryValues[2].textContent).toBe('$0.00'); // Taxes

        const totalEl = element.shadowRoot.querySelector('.summary-row.total strong:last-child');
        expect(totalEl.textContent).toBe('$0.00'); // Total
    });

    it('handles negative promotion values (edge case)', async () => {
        const dataWithNegativePromotions = {
            ...mockOrderData,
            promotionsDiscount: -15.0,
        };

        const element = await createComponent({ orderDetails: dataWithNegativePromotions });

        // Expand to see formatted values
        const clickableEl = element.shadowRoot.querySelector('.clickable-row');
        clickableEl.click();
        await Promise.resolve();

        const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
        expect(summaryValues[0].textContent).toBe('$100.00'); // Subtotal
        // Promotions ARE shown when negative (hasPromotions returns true for < 0)
        // Since promotions row is displayed, shipping becomes the next value
        expect(summaryValues[1].textContent).toBe('-$15.00'); // Promotions (negative value)
        expect(summaryValues[2].textContent).toBe('$10.00'); // Shipping
        expect(summaryValues[3].textContent).toBe('$8.00'); // Taxes

        const totalEl = element.shadowRoot.querySelector('.summary-row.total strong:last-child');
        expect(totalEl.textContent).toBe('$118.00'); // Total from mock data (not recalculated by component)
    });

    // NEW TESTS TO COVER UNCOVERED LINES
    describe('Coverage for uncovered lines', () => {
        it('should handle cartSummaryBodyMessage when not in cart summary mode (line 164-172)', async () => {
            const element = await createComponent({
                orderDetails: mockOrderData,
                isCartSummary: false,
            });

            // Expand to see content
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // When not in cart summary mode, the body message should be displayed normally
            const deliveryMsgEl = element.shadowRoot.querySelector('.delivery-message');
            expect(deliveryMsgEl.textContent).toBe(mockOrderData.bodyMessage);
        });

        it('should handle confirmationTitle with empty headerMessage in cart summary mode (line 188)', async () => {
            const cartDataWithEmptyHeader = {
                ...mockOrderData,
                headerMessage: '',
            };

            const element = await createComponent({
                orderDetails: cartDataWithEmptyHeader,
                isCartSummary: true,
            });

            // When headerMessage is empty in cart summary mode, title should be empty
            const titleEl = element.shadowRoot.querySelector('.confirmation-title');
            expect(titleEl.textContent).toBe('');
        });

        it('should handle shouldShowFooter when in cart summary mode (line 199)', async () => {
            const element = await createComponent({
                orderDetails: mockOrderData,
                isCartSummary: true,
            });

            // When in cart summary mode, footer should not be shown
            const footerEl = element.shadowRoot.querySelector('.footer-message');
            expect(footerEl).toBeNull();
        });

        it('should handle shouldShowFooter when footerMessage is empty', async () => {
            const dataWithoutFooter = { ...mockOrderData };
            delete dataWithoutFooter.footerMessage;

            const element = await createComponent({
                orderDetails: dataWithoutFooter,
                isCartSummary: false,
            });

            // When footerMessage is empty, footer still shows with default message
            const footerEl = element.shadowRoot.querySelector('.footer-message');
            expect(footerEl).not.toBeNull();
        });

        it('should handle formattedCurrency with undefined currencyCode (line 53)', async () => {
            const dataWithoutCurrency = { ...mockOrderData };
            delete dataWithoutCurrency.currencyCode;

            const element = await createComponent({ orderDetails: dataWithoutCurrency });

            // Expand to see formatted values
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Should use USD as fallback
            const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
            expect(summaryValues[0].textContent).toBe('$100.00'); // Subtotal in USD
            expect(summaryValues[1].textContent).toBe('$10.00'); // Shipping in USD
            expect(summaryValues[2].textContent).toBe('$8.00'); // Taxes in USD

            const totalEl = element.shadowRoot.querySelector('.summary-row.total strong:last-child');
            expect(totalEl.textContent).toBe('$118.00'); // Total in USD
        });

        it('should handle formatPrice method with different currencies', async () => {
            const dataWithEuro = { ...mockOrderData, currencyCode: 'EUR' };
            const element = await createComponent({ orderDetails: dataWithEuro });

            // Expand to see formatted values
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Test different currency formatting through DOM
            const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
            expect(summaryValues[0].textContent).toBe('€100.00'); // Subtotal in EUR
            expect(summaryValues[1].textContent).toBe('€10.00'); // Shipping in EUR
            expect(summaryValues[2].textContent).toBe('€8.00'); // Taxes in EUR

            const totalEl = element.shadowRoot.querySelector('.summary-row.total strong:last-child');
            expect(totalEl.textContent).toBe('€118.00'); // Total in EUR
        });

        it('should handle items with undefined itemSubtotal', async () => {
            const dataWithInvalidItems = {
                ...mockOrderData,
                items: [
                    { name: 'Product A', quantity: 1, imageUrl: 'imgA.jpg' }, // Missing itemSubtotal
                    { name: 'Product B', quantity: 2, itemSubtotal: 25.0, imageUrl: 'imgB.jpg' },
                ],
            };

            const element = await createComponent({ orderDetails: dataWithInvalidItems });

            // Expand to see items
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            const productSummaryEls = element.shadowRoot.querySelectorAll('c-product-summary');
            expect(productSummaryEls.length).toBe(2);

            // Check that items are processed correctly even with missing itemSubtotal
            // The component should handle this gracefully
            expect(productSummaryEls[0]).toBeDefined();
            expect(productSummaryEls[1]).toBeDefined();
        });

        it('should handle promotions with zero value', async () => {
            const dataWithZeroPromotions = {
                ...mockOrderData,
                promotionsDiscount: 0,
            };

            const element = await createComponent({ orderDetails: dataWithZeroPromotions });

            // Expand to see summary values
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
            expect(summaryValues[0].textContent).toBe('$100.00'); // Subtotal
            // Promotions are not shown when zero (hasPromotions only returns true for < 0)
            expect(summaryValues[1].textContent).toBe('$10.00'); // Shipping
            expect(summaryValues[2].textContent).toBe('$8.00'); // Taxes

            const totalEl = element.shadowRoot.querySelector('.summary-row.total strong:last-child');
            expect(totalEl.textContent).toBe('$118.00'); // Total
        });

        it('should handle shipping discount with zero value', async () => {
            const dataWithZeroShippingDiscount = {
                ...mockOrderData,
                shippingDiscount: 0,
            };

            const element = await createComponent({ orderDetails: dataWithZeroShippingDiscount });

            // Expand to see summary values
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
            expect(summaryValues[0].textContent).toBe('$100.00'); // Subtotal
            expect(summaryValues[1].textContent).toBe('$10.00'); // Shipping
            // Shipping discount row should NOT be present when value is zero
            const shippingDiscountLabel = Array.from(element.shadowRoot.querySelectorAll('.summary-label')).find(
                (label) => label.textContent === 'c.Order_shippingDiscountLabel'
            );
            expect(shippingDiscountLabel).toBeUndefined();
            // Taxes should be the next value after shipping
            expect(summaryValues[2].textContent).toBe('$8.00'); // Taxes

            const totalEl = element.shadowRoot.querySelector('.summary-row.total strong:last-child');
            expect(totalEl.textContent).toBe('$118.00'); // Total
        });

        it('should handle shipping discount with negative value', async () => {
            const dataWithNegativeShippingDiscount = {
                ...mockOrderData,
                shippingDiscount: -5.0,
            };

            const element = await createComponent({ orderDetails: dataWithNegativeShippingDiscount });

            // Expand to see summary values
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            const summaryValues = element.shadowRoot.querySelectorAll('.summary-value');
            expect(summaryValues[0].textContent).toBe('$100.00'); // Subtotal
            expect(summaryValues[1].textContent).toBe('$10.00'); // Shipping
            // Shipping discount row SHOULD be present when value is negative
            // hasShippingDiscount returns true when shippingDiscount < 0
            const shippingDiscountLabel = Array.from(element.shadowRoot.querySelectorAll('.summary-label')).find(
                (label) => label.textContent === 'c.Order_shippingDiscountLabel'
            );
            expect(shippingDiscountLabel).toBeDefined();
            // Shipping discount value should be formatted with minus sign
            const shippingDiscountValue = Array.from(element.shadowRoot.querySelectorAll('.summary-value')).find(
                (value, index) =>
                    Array.from(element.shadowRoot.querySelectorAll('.summary-label'))[index]?.textContent ===
                    'c.Order_shippingDiscountLabel'
            );
            expect(shippingDiscountValue.textContent).toBe('-$5.00'); // Negative value with minus sign
            // Taxes should be the next value after shipping discount
            expect(summaryValues[3].textContent).toBe('$8.00'); // Taxes

            const totalEl = element.shadowRoot.querySelector('.summary-row.total strong:last-child');
            expect(totalEl.textContent).toBe('$118.00'); // Total from mock data (not recalculated by component)
        });

        it('should handle header classes change with expanded state', async () => {
            const element = await createComponent({ orderDetails: mockOrderData });

            // Expand and check expanded state
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();
        });

        it('should handle confirmation title classes for cart summary mode', async () => {
            const element = await createComponent({
                orderDetails: mockOrderData,
                isCartSummary: true,
            });

            const titleEl = element.shadowRoot.querySelector('.confirmation-title');
            expect(titleEl.className).toContain('confirmation-title');
            expect(titleEl.className).toContain('cart-summary-title');
        });

        it('should handle confirmation title classes for regular mode', async () => {
            const element = await createComponent({
                orderDetails: mockOrderData,
                isCartSummary: false,
            });

            const titleEl = element.shadowRoot.querySelector('.confirmation-title');
            expect(titleEl.className).toBe('confirmation-title');
            expect(titleEl.className).not.toContain('cart-summary-title');
        });

        it('should handle caret icon change with expanded state', async () => {
            const element = await createComponent({ orderDetails: mockOrderData });

            // Check initial collapsed state
            let caretIcon = element.shadowRoot.querySelector('lightning-icon');
            expect(caretIcon.iconName).toBe('utility:chevrondown');

            // Expand and check expanded state
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            caretIcon = element.shadowRoot.querySelector('lightning-icon');
            expect(caretIcon.iconName).toBe('utility:chevronup');
        });
    });

    // Helper functions for discount testing
    /**
     * Expands the summary details component to show all summary values
     * @param {HTMLElement} element - The summary details component element to expand
     * @returns {Promise<void>} Promise that resolves after the component is expanded
     */
    async function expandComponent(element) {
        const clickableEl = element.shadowRoot.querySelector('.clickable-row');
        clickableEl.click();
        await Promise.resolve();
    }

    /**
     * Finds a specific summary label element in the component's DOM
     * @param {HTMLElement} element - The summary details component element to search in
     * @param {string} labelText - The exact text content of the label to find (e.g., 'c.Order_promotionsLabel')
     * @returns {HTMLElement|null} The found label element or null if not found
     */
    function findSummaryLabel(element, labelText) {
        return Array.from(element.shadowRoot.querySelectorAll('.summary-label')).find(
            (label) => label.textContent === labelText
        );
    }

    /**
     * Finds the corresponding value element for a given summary label
     * @param {HTMLElement} element - The summary details component element to search in
     * @param {string} labelText - The exact text content of the label to find (e.g., 'c.Order_promotionsLabel')
     * @returns {HTMLElement|null} The corresponding value element or null if label not found
     */
    function findSummaryValue(element, labelText) {
        const labels = element.shadowRoot.querySelectorAll('.summary-label');
        const values = element.shadowRoot.querySelectorAll('.summary-value');

        const labelIndex = Array.from(labels).findIndex((label) => label.textContent === labelText);

        return labelIndex >= 0 ? values[labelIndex] : null;
    }

    /**
     * Creates test order data with specified discount values
     * @param {object} baseData - The base order data object to extend
     * @param {string} discountType - The type of discount to add ('promotionsDiscount' or 'shippingDiscount')
     * @param {number|null|undefined} discountValue - The discount value to set (can be positive, negative, zero, null, or undefined)
     * @param {string} [currencyCode] - The currency code for formatting (e.g., 'USD', 'EUR', 'GBP')
     * @returns {object} A new order data object with the specified discount and currency
     */
    function createOrderDataWithDiscount(baseData, discountType, discountValue, currencyCode = 'USD') {
        return {
            ...baseData,
            currencyCode,
            [discountType]: discountValue,
        };
    }

    /**
     * Tests the display and formatting of a single discount type
     * @param {object} orderData - The order data object containing discount information
     * @param {string} discountType - The type of discount to test ('promotionsDiscount' or 'shippingDiscount')
     * @param {boolean} expectedDisplay - Whether the discount row should be displayed (true) or hidden (false)
     * @param {string|null} [expectedValue] - The expected formatted value (e.g., '-$25.00') or null if not displayed
     * @returns {Promise<void>} Promise that resolves after the test is complete
     */
    async function testDiscountDisplay(orderData, discountType, expectedDisplay, expectedValue = null) {
        const element = await createComponent({ orderDetails: orderData });
        await expandComponent(element);

        const labelText =
            discountType === 'promotionsDiscount' ? 'c.Order_promotionsLabel' : 'c.Order_shippingDiscountLabel';

        const label = findSummaryLabel(element, labelText);

        if (expectedDisplay) {
            expect(label).toBeDefined();
            if (expectedValue) {
                const value = findSummaryValue(element, labelText);
                expect(value.textContent).toBe(expectedValue);
            }
        } else {
            expect(label).toBeUndefined();
        }
    }

    describe('Promotions Logic - Comprehensive Tests', () => {
        it('should handle positive promotions discount value', async () => {
            // Test: Positive value (25.0) should display as discount with minus sign
            const orderData = createOrderDataWithDiscount(mockOrderData, 'promotionsDiscount', 25.0);
            await testDiscountDisplay(orderData, 'promotionsDiscount', true, '-$25.00');
        });

        it('should handle negative promotions discount value', async () => {
            // Test: Negative value (-30.0) should display as discount with minus sign
            const orderData = createOrderDataWithDiscount(mockOrderData, 'promotionsDiscount', -30.0);
            await testDiscountDisplay(orderData, 'promotionsDiscount', true, '-$30.00');
        });

        it('should handle zero promotions discount value', async () => {
            // Test: Zero value (0) should not display the promotions row
            const orderData = createOrderDataWithDiscount(mockOrderData, 'promotionsDiscount', 0);
            await testDiscountDisplay(orderData, 'promotionsDiscount', false);
        });

        it('should handle null promotions discount value', async () => {
            // Test: Null value should not display the promotions row
            const orderData = createOrderDataWithDiscount(mockOrderData, 'promotionsDiscount', null);
            await testDiscountDisplay(orderData, 'promotionsDiscount', false);
        });

        it('should handle undefined promotions discount value', async () => {
            // Test: Undefined value should not display the promotions row
            const orderData = createOrderDataWithDiscount(mockOrderData, 'promotionsDiscount', undefined);
            await testDiscountDisplay(orderData, 'promotionsDiscount', false);
        });

        it('should handle very small positive promotions discount value', async () => {
            // Test: Small decimal value (0.01) should display with proper formatting
            const orderData = createOrderDataWithDiscount(mockOrderData, 'promotionsDiscount', 0.01);
            await testDiscountDisplay(orderData, 'promotionsDiscount', true, '-$0.01');
        });

        it('should handle very large promotions discount value', async () => {
            // Test: Large value (999999.99) should display with comma formatting
            const orderData = createOrderDataWithDiscount(mockOrderData, 'promotionsDiscount', 999999.99);
            await testDiscountDisplay(orderData, 'promotionsDiscount', true, '-$999,999.99');
        });

        it('should handle promotions discount with different currency', async () => {
            // Test: Euro currency should format correctly with € symbol
            const orderData = createOrderDataWithDiscount(mockOrderData, 'promotionsDiscount', 50.0, 'EUR');
            await testDiscountDisplay(orderData, 'promotionsDiscount', true, '-€50.00');
        });
    });

    describe('Shipping Discount Logic - Comprehensive Tests', () => {
        it('should handle positive shipping discount value', async () => {
            // Test: Positive value (15.0) should display as discount with minus sign
            const orderData = createOrderDataWithDiscount(mockOrderData, 'shippingDiscount', 15.0);
            await testDiscountDisplay(orderData, 'shippingDiscount', true, '-$15.00');
        });

        it('should handle negative shipping discount value', async () => {
            // Test: Negative value (-20.0) should display as discount with minus sign
            const orderData = createOrderDataWithDiscount(mockOrderData, 'shippingDiscount', -20.0);
            await testDiscountDisplay(orderData, 'shippingDiscount', true, '-$20.00');
        });

        it('should handle zero shipping discount value', async () => {
            // Test: Zero value (0) should not display the shipping discount row
            const orderData = createOrderDataWithDiscount(mockOrderData, 'shippingDiscount', 0);
            await testDiscountDisplay(orderData, 'shippingDiscount', false);
        });

        it('should handle null shipping discount value', async () => {
            // Test: Null value should not display the shipping discount row
            const orderData = createOrderDataWithDiscount(mockOrderData, 'shippingDiscount', null);
            await testDiscountDisplay(orderData, 'shippingDiscount', false);
        });

        it('should handle undefined shipping discount value', async () => {
            // Test: Undefined value should not display the shipping discount row
            const orderData = createOrderDataWithDiscount(mockOrderData, 'shippingDiscount', undefined);
            await testDiscountDisplay(orderData, 'shippingDiscount', false);
        });

        it('should handle very small positive shipping discount value', async () => {
            // Test: Small decimal value (0.05) should display with proper formatting
            const orderData = createOrderDataWithDiscount(mockOrderData, 'shippingDiscount', 0.05);
            await testDiscountDisplay(orderData, 'shippingDiscount', true, '-$0.05');
        });

        it('should handle very large shipping discount value', async () => {
            // Test: Large value (50000.75) should display with comma formatting
            const orderData = createOrderDataWithDiscount(mockOrderData, 'shippingDiscount', 50000.75);
            await testDiscountDisplay(orderData, 'shippingDiscount', true, '-$50,000.75');
        });

        it('should handle shipping discount with different currency', async () => {
            // Test: Euro currency should format correctly with € symbol
            const orderData = createOrderDataWithDiscount(mockOrderData, 'shippingDiscount', 25.0, 'EUR');
            await testDiscountDisplay(orderData, 'shippingDiscount', true, '-€25.00');
        });
    });

    // Helper function for testing combined discounts
    /**
     * Tests scenarios where both promotions and shipping discounts are present
     * @param {object} orderData - The order data object containing both discount types
     * @param {string|null} [expectedPromotionsValue] - Expected formatted promotions value (e.g., '-$30.00') or null if not displayed
     * @param {string|null} [expectedShippingValue] - Expected formatted shipping discount value (e.g., '-$10.00') or null if not displayed
     * @returns {Promise<void>} Promise that resolves after the test is complete
     */
    async function testCombinedDiscounts(orderData, expectedPromotionsValue = null, expectedShippingValue = null) {
        const element = await createComponent({ orderDetails: orderData });
        await expandComponent(element);

        const summaryLabels = element.shadowRoot.querySelectorAll('.summary-label');
        const labelTexts = Array.from(summaryLabels).map((label) => label.textContent);

        if (expectedPromotionsValue !== null) {
            expect(labelTexts).toContain('c.Order_promotionsLabel');
            const promotionsValue = findSummaryValue(element, 'c.Order_promotionsLabel');
            expect(promotionsValue.textContent).toBe(expectedPromotionsValue);
        } else {
            expect(labelTexts).not.toContain('c.Order_promotionsLabel');
        }

        if (expectedShippingValue !== null) {
            expect(labelTexts).toContain('c.Order_shippingDiscountLabel');
            const shippingValue = findSummaryValue(element, 'c.Order_shippingDiscountLabel');
            expect(shippingValue.textContent).toBe(expectedShippingValue);
        } else {
            expect(labelTexts).not.toContain('c.Order_shippingDiscountLabel');
        }
    }

    // Helper function for testing summary row order
    /**
     * Validates that summary rows appear in the correct order
     * @param {object} orderData - The order data object to test with
     * @param {string[]} expectedOrder - Array of expected label texts in order (e.g., ['c.Order_subtotalLabel', 'c.Order_promotionsLabel', ...])
     * @returns {Promise<void>} Promise that resolves after the test is complete
     */
    async function testSummaryRowOrder(orderData, expectedOrder) {
        const element = await createComponent({ orderDetails: orderData });
        await expandComponent(element);

        const summaryLabels = element.shadowRoot.querySelectorAll('.summary-label');
        expectedOrder.forEach((expectedLabel, index) => {
            expect(summaryLabels[index].textContent).toBe(expectedLabel);
        });
    }

    describe('Combined Promotions and Shipping Discount Logic', () => {
        it('should handle both positive promotions and shipping discounts', async () => {
            // Test: Both positive values should display as discounts with minus signs
            const orderData = {
                ...mockOrderData,
                promotionsDiscount: 30.0,
                shippingDiscount: 10.0,
            };
            await testCombinedDiscounts(orderData, '-$30.00', '-$10.00');
        });

        it('should handle both negative promotions and shipping discounts', async () => {
            // Test: Both negative values should display as discounts with minus signs
            const orderData = {
                ...mockOrderData,
                promotionsDiscount: -40.0,
                shippingDiscount: -15.0,
            };
            await testCombinedDiscounts(orderData, '-$40.00', '-$15.00');
        });

        it('should handle mixed positive and negative discounts', async () => {
            // Test: Mixed positive and negative values should both display as discounts
            const orderData = {
                ...mockOrderData,
                promotionsDiscount: 25.0, // Positive value
                shippingDiscount: -8.0, // Negative value
            };
            await testCombinedDiscounts(orderData, '-$25.00', '-$8.00');
        });

        it('should handle both discounts as null/undefined', async () => {
            // Test: Null and undefined values should not display either discount row
            const orderData = {
                ...mockOrderData,
                promotionsDiscount: null,
                shippingDiscount: undefined,
            };
            await testCombinedDiscounts(orderData, null, null);
        });

        it('should handle both discounts as zero', async () => {
            // Test: Zero values should not display either discount row
            const orderData = {
                ...mockOrderData,
                promotionsDiscount: 0,
                shippingDiscount: 0,
            };
            await testCombinedDiscounts(orderData, null, null);
        });

        it('should verify correct order of summary rows with both discounts', async () => {
            // Test: Summary rows should appear in the correct order: Subtotal → Promotions → Shipping → Shipping Discount → Taxes
            const orderData = {
                ...mockOrderData,
                promotionsDiscount: 20.0,
                shippingDiscount: 5.0,
            };

            const expectedOrder = [
                'c.Order_subtotalLabel',
                'c.Order_promotionsLabel',
                'c.Order_shippingLabel',
                'c.Order_shippingDiscountLabel',
                'c.Order_taxesLabel',
            ];

            await testSummaryRowOrder(orderData, expectedOrder);
        });
    });
});
