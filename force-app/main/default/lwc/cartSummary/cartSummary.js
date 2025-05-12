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
    CHECKOUT: 'button-checkout'
};

// Button label constants
const BUTTON_LABELS = {
    CHECKOUT: 'Checkout'
};

/**
 * @description CartSummary component displays cart summary information with action buttons
 * @example
 * <c-cart-summary cart-summary={cartSummaryData}></c-cart-summary>
 */
export default class CartSummary extends LightningElement {
    /**
     * @description Cart summary data containing button information
     * @type {Object}
     */
    @api cartSummary;

    /**
     * @description Handles button click events
     * @param {Event} event - The click event
     */
    handleClick(event) {
        const buttonClass = event.target.parentNode?.classList[0];
        
        if (!buttonClass || (buttonClass !== BUTTON_CLASSES.CHECKOUT && buttonClass !== BUTTON_CLASSES.VIEW_CART)) {
            return;
        }

        const button = this.buttons.find(btn => btn.class === buttonClass);
        if (button?.buttonLink) {
            window.open(button.buttonLink, '_blank');
        }
    }

    /**
     * @description Computed property that returns formatted button data
     * @returns {Array} Array of button objects with class and variant properties
     */
    get buttons() {
        if (!this.cartSummary?.buttons?.length) {
            return [];
        }

        return this.cartSummary.buttons.map(button => ({
            ...button,
            class: button.buttonLabel === BUTTON_LABELS.CHECKOUT 
                ? BUTTON_CLASSES.CHECKOUT 
                : BUTTON_CLASSES.VIEW_CART,
            variant: button.buttonLabel === BUTTON_LABELS.CHECKOUT 
                ? 'primary' 
                : 'secondary'
        }));
    }
}
