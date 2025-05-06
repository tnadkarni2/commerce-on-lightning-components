/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { LightningElement, api } from 'lwc';
import { mockProductVariants } from './constants';

export default class ProductVariants extends LightningElement {
    @api productVariants = mockProductVariants;
    selectedVariant = null;

    handleVariantClick(event) {
        const variantValue = event.currentTarget.dataset.value;
        console.log('variantValue::::', variantValue);
        this.selectedVariant = variantValue;

        // Dispatch event to notify parent component of selection
        this.dispatchEvent(
            new CustomEvent('variantselection', {
                detail: {
                    name: this.productVariants[0].name,
                    option: variantValue,
                },
            })
        );

        // Update selected styling
        this.template.querySelectorAll('.variant-button').forEach((button) => {
            if (button.dataset.value === variantValue) {
                button.classList.add('selected');
            } else {
                button.classList.remove('selected');
            }
        });
    }
}
