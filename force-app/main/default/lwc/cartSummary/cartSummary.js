/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { api, LightningElement, track } from 'lwc';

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

    /**
     * @description Content type from the agent response
     * @type {string}
     */

    @api contentType = 'cartSummary';

    /**
     * @description Cart summary data containing button information
     * @type {CartSummaryData}
     */
    @api cartSummary = {
        buttons: [
            {
                buttonLabel: 'Checkout',
                buttonLink: '/checkout',
                variant: 'secondary',
            },
        ],
        footer: 'Shipping and taxes calculated at checkout',
    };

    /**
     * @description Conversation entry ID needed for express button generation
     * @type {string} Entry ID
     */
    @api entryId = '';

    /**
     * @description Tracks whether the express payment component has finished loading
     * @type {boolean}
     */
    @track isExpressLoaded = false;

    /**
     * @description Handles the expressLoaded event from c-express-payment component
     */
    handleExpressLoaded() {
        this.isExpressLoaded = true;
    }

    /**
     * @description Gets the CSS classes for the loading container
     * @returns {string} CSS classes based on loading state
     */
    get loadingContainerClass() {
        return `loading-container slds-is-relative${this.isExpressLoaded ? ' loaded' : ''}`;
    }

    /**
     * @description Gets the CSS classes for the express container
     * @returns {string} CSS classes based on loading state
     */
    get expressContainerClass() {
        const baseClasses =
            'express-container slds-col slds-p-left_medium slds-p-right_medium slds-p-top_x-small slds-p-top_x-small';
        return this.isExpressLoaded ? `${baseClasses} slds-p-bottom_x-small` : baseClasses;
    }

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
        if (!Array.isArray(this.cartSummary?.buttons)) {
            return [];
        }

        return this.cartSummary.buttons.map((button) => ({
            ...button,
            class: button.buttonLabel === BUTTON_LABELS.CHECKOUT ? BUTTON_CLASSES.CHECKOUT : BUTTON_CLASSES.VIEW_CART,
            variant: button.buttonLabel === BUTTON_LABELS.CHECKOUT ? 'primary' : 'secondary',
        }));
    }
}
