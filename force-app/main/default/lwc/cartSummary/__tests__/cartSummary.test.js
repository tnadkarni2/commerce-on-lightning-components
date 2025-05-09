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
    buttons: [
        {
            buttonLabel: 'Checkout',
            buttonUrl: 'https://checkout-url.com',
        },
        {
            buttonLabel: 'View Cart',
            buttonUrl: 'https://cart-url.com',
        },
    ],
    header: 'Your Cart',
    footer: 'Total Items: 3',
};

describe('c-cart-summary', () => {
    let element;

    beforeEach(() => {
        element = createElement('c-cart-summary', {
            is: CartSummary,
        });
        element.cartSummary = mockCartSummary;
        document.body.appendChild(element);
    });

    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    it('should set cart summary correctly', () => {
        expect(element.cartSummary).toEqual(mockCartSummary);
    });

    it('should log click event when handleClick is called', () => {
        const handler = jest.fn();
        element.addEventListener('click', handler);

        const button = element.shadowRoot.querySelector('c-common-button');
        button.click();

        expect(handler).toHaveBeenCalled();
    });

    it('should render header with correct value and styling', () => {
        const header = element.shadowRoot.querySelector('.cart-summary-header');
        expect(header.value).toBe(mockCartSummary.header);
    });

    it('should render buttons with correct styling', () => {
        const buttons = element.shadowRoot.querySelectorAll('c-common-button');

        expect(buttons).toHaveLength(2);

        // Verify Checkout button styling
        expect(buttons[0].classList.contains('button-checkout')).toBe(true);
        expect(buttons[0].variant).toBe('primary');

        // Verify View Cart button styling
        expect(buttons[1].classList.contains('button-view-cart')).toBe(true);
        expect(buttons[1].variant).toBe('secondary');

        console.log('buttons', buttons[0]);
    });

    it('should render footer with correct value and styling', () => {
        const footer = element.shadowRoot.querySelector('.cart-summary-footer');
        expect(footer.value).toBe(mockCartSummary.footer);
    });
});
