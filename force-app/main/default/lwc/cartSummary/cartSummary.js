/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { api, LightningElement } from 'lwc';

export default class CartSummary extends LightningElement {
    @api cartSummary;
    @api configuration;
    @api conversationEntry;

    handleClick(event) {
        console.log('handleClick', event);
        //window.parent.location.assign("https://agent-gatos-production.mobify-storefront.com/global/en-GB/cart");
    }

    get buttons() {
        let buttons = [];
        if (this.cartSummary?.buttons) {
            this.cartSummary?.buttons.forEach((button) => {
                buttons.push({
                    ...button,
                    class: button.buttonLabel === 'Checkout' ? 'button-checkout' : 'button-view-cart',
                    variant: button.buttonLabel === 'Checkout' ? 'primary' : 'secondary',
                });
            });
        }
        return buttons;
    }
}
