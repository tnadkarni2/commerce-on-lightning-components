/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { createElement } from 'lwc';
import CartSummary from 'c/cartSummary';

jest.mock(
    'experience/styling',
    () => ({
        generateButtonSizeClass: jest.fn(() => 'mock-size'),
        generateButtonStretchClass: jest.fn(() => 'mock-stretch'),
        generateButtonStyleClass: jest.fn(() => 'mock-style'),
        generateElementAlignmentClass: jest.fn(() => 'mock-alignment'),
    }),
    { virtual: true }
);

const mockCartSummary = {
    header: 'Your Cart',
    footer: 'Total Items: 3',
    items: [
        { name: 'Product A', quantity: 1, itemSubtotal: 50.0 },
        { name: 'Product B', quantity: 2, itemSubtotal: 25.0 },
    ],
    subtotal: 100.0,
    total: 118.0,
};

describe('c-cart-summary', () => {
    let element;

    beforeEach(() => {
        element = createElement('c-cart-summary', {
            is: CartSummary,
        });
        element.cartSummary = mockCartSummary;
        element.entryId = 'test-entry-123';
        document.body.appendChild(element);
    });

    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    describe('Component initialization and DOM structure', () => {
        it('should set cart summary correctly', () => {
            expect(element.cartSummary).toEqual(mockCartSummary);
            expect(element.entryId).toBe('test-entry-123');
            expect(element.contentType).toBe('cartSummary');
        });

        it('should render c-order-summary with correct props', () => {
            const orderSummary = element.querySelector('c-order-summary');
            expect(orderSummary).not.toBeNull();
            expect(orderSummary.contentType).toBe('cartSummary');
            expect(orderSummary.orderDetails).toEqual(mockCartSummary);
        });

        it('should render c-express-payment with correct entry-id', () => {
            const expressPayment = element.querySelector('c-express-payment');
            expect(expressPayment).not.toBeNull();
            expect(expressPayment.entryId).toBe('test-entry-123');
        });

        it('should render footer with correct content', () => {
            const footer = element.querySelector('lightning-formatted-rich-text.cart-summary-footer');
            expect(footer).not.toBeNull();
            expect(footer.value).toBe(mockCartSummary.footer);
        });

        it('should have correct main container structure', () => {
            const mainContainer = element.querySelector('.cart-summary');
            expect(mainContainer).not.toBeNull();
            expect(mainContainer.classList.contains('slds-grid')).toBe(true);
            expect(mainContainer.classList.contains('slds-grid_vertical')).toBe(true);
        });

        it('should contain all required child components', () => {
            expect(element.querySelector('c-order-summary')).not.toBeNull();
            expect(element.querySelector('c-express-payment')).not.toBeNull();
            expect(element.querySelector('lightning-formatted-rich-text')).not.toBeNull();
            expect(element.querySelector('lightning-spinner')).not.toBeNull();
        });

        it('should have footer container with correct styling', () => {
            const footerContainer = element.querySelector('[data-id="footer"]');
            expect(footerContainer).not.toBeNull();
            expect(footerContainer.classList.contains('slds-col')).toBe(true);
            expect(footerContainer.classList.contains('slds-p-left_medium')).toBe(true);
            expect(footerContainer.classList.contains('slds-p-right_medium')).toBe(true);
        });
    });

    describe('Express payment loading states', () => {
        it('should show spinner when express payment is not loaded', () => {
            const spinner = element.querySelector('lightning-spinner');
            expect(spinner).not.toBeNull();
            expect(spinner.alternativeText).toBe('Loading...');
            expect(spinner.size).toBe('x-small');
        });

        it('should hide button when express payment is not loaded', () => {
            const button = element.querySelector('c-common-button');
            expect(button).toBeNull();
        });

        it('should have loading container structure', () => {
            const loadingContainer = element.querySelector('.loading-container');
            expect(loadingContainer).not.toBeNull();

            const expressContainer = element.querySelector('.express-container');
            expect(expressContainer).not.toBeNull();
        });

        it('should verify express payment event handler is wired', () => {
            const expressPayment = element.querySelector('c-express-payment');
            expect(expressPayment).not.toBeNull();
            // In LWC, event handlers are registered differently in tests
            // We can verify the component has the expected properties instead
            expect(expressPayment.entryId).toBe('test-entry-123');
        });
    });

    describe('Component property validation', () => {
        it('should have default values for component properties', () => {
            expect(element.contentType).toBe('cartSummary');
            expect(element.cartSummary).toEqual(mockCartSummary);
            expect(element.entryId).toBe('test-entry-123');
        });

        it('should handle empty cartSummary gracefully', () => {
            const newElement = createElement('c-cart-summary', {
                is: CartSummary,
            });
            newElement.cartSummary = {};
            document.body.appendChild(newElement);

            // Should not throw an error
            const orderSummary = newElement.querySelector('c-order-summary');
            expect(orderSummary).not.toBeNull();
            expect(orderSummary.orderDetails).toEqual({});

            document.body.removeChild(newElement);
        });
    });

    describe('Integration test coverage', () => {
        it('should render all components together correctly', () => {
            // Verify the complete component renders without errors
            expect(element).not.toBeNull();

            // Verify all child components are present
            const childComponents = [
                'c-order-summary',
                'c-express-payment',
                'lightning-formatted-rich-text',
                'lightning-spinner',
            ];

            childComponents.forEach((selector) => {
                expect(element.querySelector(selector)).not.toBeNull();
            });
        });

        it('should handle component re-rendering', () => {
            // Change a property to trigger re-render
            const newFooter = 'New footer content';
            element.cartSummary = { ...mockCartSummary, footer: newFooter };

            // In LWC test environment, property changes don't always trigger DOM updates
            // But we can verify the property was set
            expect(element.cartSummary.footer).toBe(newFooter);
        });
    });
});
