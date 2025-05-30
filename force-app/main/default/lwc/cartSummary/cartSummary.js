/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { api, LightningElement } from 'lwc';

// Button class constants
const BUTTON_CLASSES = {
    VIEW_CART: 'button-view-cart',
    CHECKOUT: 'button-checkout',
};

// Button label constants
const BUTTON_LABELS = {
    CHECKOUT: 'Checkout',
};

/**
 * @typedef {object} CartButton
 * @property {string} buttonLabel - The label of the button
 * @property {string} buttonLink - The URL the button links to
 * @property {string} class - The CSS class of the button
 * @property {string} variant - The variant of the button (primary/secondary)
 */

/**
 * @typedef {object} CartSummaryData
 * @property {CartButton[]} buttons - Array of buttons
 * @property {string} header - Rich text content for the header
 * @property {string} footer - Rich text content for the footer
 */

/**
 * @description CartSummary component displays cart summary information with action buttons
 * @example
 * <c-cart-summary cart-summary={cartSummaryData}></c-cart-summary>
 */
export default class CartSummary extends LightningElement {
    static renderMode = 'light';

    @api contentType = 'cartSummary';

    /**
     * @description Cart summary data containing button information
     * @type {CartSummaryData}
     */
    @api cartSummary = {
        orderId: '00000703',
        currencyCode: 'USD',
        summaryInfo: 'Done! Re-nylon and suede sneakers in beige & brown, size 10 was added to the cart.',
        items: [
            {
                name: 'Apple iPod Classic',
                quantity: 1,
                itemSubtotal: 199.0,
                imageUrl:
                    'https://zyom-004.unified.demandware.net/on/demandware.static/-/Sites-electronics-m-catalog/default/dwe344e0c6/images/large/ipod-classic-black.jpg',
                facets: [
                    { type: 'Size', value: '120 GB' },
                    { type: 'Color', value: 'Black' },
                ],
            },
            {
                name: 'Apple iPod Classic',
                quantity: 1,
                itemSubtotal: 219.99,
                imageUrl:
                    'https://zyom-004.unified.demandware.net/on/demandware.static/-/Sites-electronics-m-catalog/default/dw9c8160b1/images/large/ipod-classic-silver.jpg',
                facets: [
                    { type: 'Size', value: '120 GB' },
                    { type: 'Color', value: 'Silver' },
                ],
            },
            {
                name: "Men's Leather Luggage Fisherman Bag",
                quantity: 1,
                itemSubtotal: 162.0,
                imageUrl:
                    'https://zyom-004.unified.demandware.net/on/demandware.static/-/Sites-apparel-m-catalog/default/dw684e0304/images/large/M1355_001.jpg',
                facets: [
                    { type: 'Size', value: '12' },
                    { type: 'Color', value: 'Black' },
                ],
            },
            {
                name: 'Basic Leg Trousers',
                quantity: 1,
                itemSubtotal: 195.0,
                imageUrl:
                    'https://zyom-004.unified.demandware.net/on/demandware.static/-/Sites-apparel-m-catalog/default/dwc37a8ae6/images/large/90011212_B9W_0.jpg',
                facets: [
                    { type: 'Size', value: '34' },
                    { type: 'Color', value: 'Silver' },
                ],
            },
        ],
        orderSubtotal: 775.99,
        shippingCost: 15.99,
        taxes: 39.6,
        orderTotal: 831.58,
        buttons: [],
    };

    /**
     * @description Handles button click events
     * @param {Event} event - The click event
     */
    handleButtonClick(event) {
        const buttonClass = event.currentTarget.dataset.buttonClass;

        if (!buttonClass || (buttonClass !== BUTTON_CLASSES.CHECKOUT && buttonClass !== BUTTON_CLASSES.VIEW_CART)) {
            return;
        }

        const button = this.buttons.find((btn) => btn.class === buttonClass);
        if (button?.buttonLink) {
            window.open(button.buttonLink, '_blank');
        }
    }

    /**
     * @description Computed property that returns formatted button data
     * @returns {Array} Array of button objects with class and variant properties
     */
    get buttons() {
        return [
            {
                class: 'button-checkout',
                buttonLabel: 'Checkout',
                variant: 'secondary',
            },
        ];
    }
}
