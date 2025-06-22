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
     * Creates and appends the c-summary-details to the DOM.
     * @param {object} [config] - Configuration object to assign to the component element.
     * @returns {Promise<HTMLElement>} A promise that resolves to the component element after it has rendered.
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
        const totalEl = element.shadowRoot.querySelector('.summary-row.total span:last-child');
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
            shippingDiscount: 10.0,
            promotionsDiscount: 25.0,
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

            const totalEl = element.shadowRoot.querySelector('.summary-row.total span:last-child');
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

            const totalEl = element.shadowRoot.querySelector('.summary-row.total span:last-child');
            expect(totalEl.textContent).toBe('$0.00');
        });

        it('handles negative promotion values (edge case)', async () => {
            // Negative promotion values should NOT display promotions row
            // because hasPromotions checks for > 0, not != 0
            const negativePromotionData = {
                ...mockOrderData,
                promotionsDiscount: -50.0, // Negative value test
            };

            const element = await createComponent({ orderDetails: negativePromotionData });

            // Expand to see summary
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            // Check that promotions row is NOT displayed for negative value
            // This is correct behavior because hasPromotions only returns true for positive values
            const promotionsLabels = element.shadowRoot.querySelectorAll('.summary-label');

            const promotionsLabelFound = Array.from(promotionsLabels).some(
                (label) => label.textContent === 'c.Order_promotionsLabel'
            );
            expect(promotionsLabelFound).toBe(false); // Should be false for negative values
        });

        it('verifies header classes change with expanded state', async () => {
            const element = await createComponent({ orderDetails: mockOrderData });

            // Check initial state
            let headerEl = element.shadowRoot.querySelector('.confirmation-header');
            expect(headerEl.classList.contains('expanded')).toBe(false);

            // Expand
            const clickableEl = element.shadowRoot.querySelector('.clickable-row');
            clickableEl.click();
            await Promise.resolve();

            headerEl = element.shadowRoot.querySelector('.confirmation-header');
            expect(headerEl.classList.contains('expanded')).toBe(true);

            // Collapse
            clickableEl.click();
            await Promise.resolve();

            headerEl = element.shadowRoot.querySelector('.confirmation-header');
            expect(headerEl.classList.contains('expanded')).toBe(false);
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
            const totalEl = element.shadowRoot.querySelector('.summary-row.total span:last-child');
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
            const totalEl = element.shadowRoot.querySelector('.summary-row.total span:last-child');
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
});
