/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { api, LightningElement } from 'lwc';
import {
    applePayFailedLabel,
    applePayCompletedLabel,
    categoryRecommendationTextMessageLabel,
    productSelectionTextMessageLabel,
} from './labels';

const MESSAGE_CONTENT_CLASS = 'embedded-messaging-message-content';
const ENDUSER = 'EndUser';
const AGENT = 'Agent';
const CHATBOT = 'Chatbot';
const PARTICIPANT_TYPES = [ENDUSER, AGENT, CHATBOT];
const CONTENT_TYPES = Object.freeze({
    PRODUCT_RECOMMENDATIONS: 'productRecommendations',
    PRODUCT_VARIANTS: 'variant',
    PRODUCT_DETAILS: 'productDetails',
    CART_SUMMARY: 'cartSummary',
    ORDER_CONFIRMATION: 'orderConfirmation',
    ORDER_COMPLETED: 'orderCompleted',
});

// Dynamic component mapping - easily extensible for new content types
const CONTENT_TYPE_COMPONENT_MAP = Object.freeze({
    [CONTENT_TYPES.PRODUCT_RECOMMENDATIONS]: {
        componentName: 'c-product-search-recommendations',
        dataProcessor: 'processProductRecommendations',
        eventHandlers: ['onaddtocart', 'onselectcategory', 'onshowproduct'],
    },
    [CONTENT_TYPES.PRODUCT_DETAILS]: {
        componentName: 'c-product-details',
        dataProcessor: 'processProductDetails',
        eventHandlers: ['onaddtocart'],
    },
    [CONTENT_TYPES.PRODUCT_VARIANTS]: {
        componentName: 'c-product-variants',
        dataProcessor: 'processProductVariants',
        eventHandlers: ['onvariantselect'],
    },
    [CONTENT_TYPES.CART_SUMMARY]: {
        componentName: 'c-cart-summary',
        dataProcessor: 'processCartSummary',
        eventHandlers: ['oncheckout'],
    },
    [CONTENT_TYPES.ORDER_CONFIRMATION]: {
        componentName: 'c-summary-details',
        dataProcessor: 'processOrderConfirmation',
        eventHandlers: [],
    },
});

// Default fallback for rich text content
const DEFAULT_RICH_TEXT_CONFIG = {
    componentName: 'lightning-formatted-rich-text',
    dataProcessor: null, // Rich text content doesn't need data processing
    eventHandlers: [],
};

/**
 * A Lightning Web Component (LWC) that renders dynamic content within a commerce messaging interface.
 *
 * This component is designed to handle different types of message payloads, including plain text
 * and structured product recommendation messages. It parses incoming message data, determines
 * how to render it, and provides interaction support such as "Add to Cart" functionality.
 *
 * Key Features:
 * - Parses `conversationEntry` payloads to extract static text or JSON content.
 * - Supports rendering of product recommendation messages.
 * - Supports different sender types: EndUser, Agent, and Chatbot.
 * - Sends structured "Add to Cart" messages through the provided configuration utilities.
 *
 * Usage:
 * Pass a `conversationEntry` object (likely from an agent or bot conversation system)
 * and a `configuration` object that includes a `util.sendTextMessage()` method.
 *
 * Example:
 * <c-dynamic-content-renderer
 * configuration={configuration}
 * conversation-entry={entry}>
 * </c-dynamic-content-renderer>
 * @class
 * @augments LightningElement
 */
export default class DynamicContentRenderer extends LightningElement {
    static renderMode = 'light';
    /**
     * Configuration object passed to the component, typically includes utilities like sendTextMessage.
     * @type {object}
     */
    @api configuration;

    _conversationEntry;

    /**
     * Sets the conversation entry and triggers processing of the entry payload.
     * @param {object} value - The conversation entry containing metadata and payload.
     */
    @api
    set conversationEntry(value) {
        this._conversationEntry = value;
        this.processEntryPayload();
    }

    /**
     * Gets the conversation entry.
     * @returns {object} The current conversation entry containing metadata and payload.
     */
    get conversationEntry() {
        return this._conversationEntry;
    }

    /** @type {string} */
    contentType = '';

    /** @type {object} */
    entryPayload = {};

    /** @type {string} */
    entryId = '';

    /** @type {object|string|undefined} */
    staticText;

    /** @type {Array<object>} */
    productData = [];

    /** @type {string} */
    productsDescription = '';

    /** @type {Array<object>} */
    categoryData = [];

    /** @type {string} */
    categoriesDescription = '';

    /** @type {string} */
    userQuery = '';

    /** @type {boolean} */
    isCartMgmtSupported = false;

    /** @type {Array<object>} */
    productVariants = [];

    /** @type {object} */
    productDetails = {};

    /** @type {object} */
    cartSummary = {};

    /** @type {Array<object>} */
    orderDetails = [];

    /** @type {object} */
    componentData = {};

    /**
     * Processes the raw entry payload to extract contentType, static text, and product data.
     * Parses JSON content if applicable.
     */
    processEntryPayload() {
        this.resetState();
        try {
            const rawPayload = this._conversationEntry?.entryPayload;

            try {
                this.entryPayload = JSON.parse(rawPayload);
            } catch {
                this.entryPayload = {
                    abstractMessage: {
                        staticContent: {
                            text: rawPayload,
                        },
                    },
                };
            }

            this.staticText = this.entryPayload?.abstractMessage?.staticContent;
            this.entryId = this.entryPayload.id;

            try {
                if (typeof this.staticText?.text === 'string' && this._conversationEntry?.sender?.role === CHATBOT) {
                    try {
                        this.parsedText = JSON.parse(this.staticText.text);
                        this.contentType = this.parsedText?.contentType || Object.keys(this.parsedText)[0] || '';
                        if (!Object.values(CONTENT_TYPES).includes(this.contentType)) {
                            this.contentType = ''; // Reset to empty for unsupported content types
                            this.parsedText = this.staticText?.text;
                        }
                    } catch (error) {
                        // Silently handle non-JSON text content
                        this.parsedText = this.staticText?.text;
                    }
                } else if (
                    this._conversationEntry?.sender?.role === ENDUSER &&
                    Object.keys(JSON.parse(this.staticText.text))[0] === 'orderCompleted'
                ) {
                    this.contentType = 'orderCompleted';
                    this.parsedText = JSON.parse(this.staticText.text);
                } else {
                    this.parsedText = this.staticText?.text;
                }
            } catch (error) {
                // Silently handle non-JSON text content
                this.parsedText = this.staticText?.text;
            }

            if (
                this.isProductRecommendations &&
                (this.parsedText?.productsDetails || this.parsedText?.productRecommendations?.productsDetails)
            ) {
                this.productData =
                    this.parsedText?.productsDetails?.products ||
                    this.parsedText?.productRecommendations?.productsDetails?.products;
                this.productsDescription =
                    this.parsedText?.productsDetails?.description ||
                    this.parsedText?.productRecommendations?.productsDetails?.description;
                this.userQuery = this.parsedText?.userQuery || this.parsedText?.productRecommendations?.userQuery || '';
                this.isCartMgmtSupported =
                    this.parsedText?.isCartMgmtSupported ||
                    this.parsedText?.productRecommendations?.isCartMgmtSupported ||
                    false;
            }

            if (
                this.isProductRecommendations &&
                (this.parsedText?.categoryDetails || this.parsedText?.productRecommendations?.categoryDetails)
            ) {
                this.categoryData =
                    this.parsedText?.categoryDetails?.categories ||
                    this.parsedText?.productRecommendations?.categoryDetails?.categories;
                this.categoriesDescription =
                    this.parsedText?.categoryDetails?.description ||
                    this.parsedText?.productRecommendations?.categoryDetails?.description;
                this.userQuery = this.parsedText?.userQuery || this.parsedText?.productRecommendations?.userQuery || '';
            }

            if (this.isProductVariants && (this.parsedText?.details || this.parsedText?.productVariants?.details)) {
                this.productVariants = this.parsedText?.details || this.parsedText?.productVariants?.details;
            }

            if (this.isProductDetails && (this.parsedText?.details || this.parsedText?.productDetails?.details)) {
                this.productDetails = Array.isArray(this.parsedText?.details)
                    ? this.parsedText?.details[0]
                    : Array.isArray(this.parsedText?.productDetails?.details)
                    ? this.parsedText?.productDetails?.details[0]
                    : {};
            }

            if (
                this.isCartSummary &&
                (this.parsedText?.details ||
                    this.parsedText?.cartSummary?.details ||
                    this.parsedText?.cartSummary?.cartDetails)
            ) {
                this.cartSummary =
                    this.parsedText?.details ||
                    this.parsedText?.cartSummary?.details ||
                    this.parsedText?.cartSummary?.cartDetails;
            }

            if (this.isOrderConfirmation && (this.parsedText?.details || this.parsedText?.orderConfirmation?.details)) {
                this.orderDetails = this.parsedText?.details || this.parsedText?.orderConfirmation?.details;
            }
        } catch (error) {
            console.error('Failed to process entryPayload:', error);
        }
    }

    /**
     * Resets the state of the component.
     */
    resetState() {
        this.contentType = '';
        this.productData = [];
        this.productVariants = [];
        this.productDetails = {};
        this.productsDescription = '';
        this.categoryData = [];
        this.categoriesDescription = '';
        this.userQuery = '';
        this.isCartMgmtSupported = false;
        this.cartSummary = {};
        this.entryPayload = {};
        this.staticText = undefined;
        this.parsedText = {};
        this.componentData = {};
        this.currentComponentConfig = null;
    }

    /**
     * Gets the component configuration based on the current contentType.
     * @returns {object} The component configuration object.
     */
    getComponentConfig() {
        return CONTENT_TYPE_COMPONENT_MAP[this.contentType] || DEFAULT_RICH_TEXT_CONFIG;
    }

    /**
     * Processes product recommendations data.
     * @returns {object} The processed component data.
     */
    processProductRecommendations() {
        if (this.parsedText?.productsDetails || this.parsedText?.productRecommendations?.productsDetails) {
            this.componentData.productData =
                this.parsedText?.productsDetails?.products ||
                this.parsedText?.productRecommendations?.productsDetails?.products;
            this.componentData.productsDescription =
                this.parsedText?.productsDetails?.description ||
                this.parsedText?.productRecommendations?.productsDetails?.description;
            this.componentData.userQuery =
                this.parsedText?.userQuery || this.parsedText?.productRecommendations?.userQuery || '';
            this.componentData.isCartMgmtSupported =
                this.parsedText?.isCartMgmtSupported ||
                this.parsedText?.productRecommendations?.isCartMgmtSupported ||
                false;
        }
        if (this.parsedText?.categoryDetails || this.parsedText?.productRecommendations?.categoryDetails) {
            this.componentData.categoryData =
                this.parsedText?.categoryDetails?.categories ||
                this.parsedText?.productRecommendations?.categoryDetails?.categories;
            this.componentData.categoriesDescription =
                this.parsedText?.categoryDetails?.description ||
                this.parsedText?.productRecommendations?.categoryDetails?.description;
            this.componentData.userQuery =
                this.parsedText?.userQuery || this.parsedText?.productRecommendations?.userQuery || '';
        }
        return this.componentData;
    }

    /**
     * Processes product details data.
     * @returns {object} The processed component data.
     */
    processProductDetails() {
        if (this.parsedText?.details || this.parsedText?.productDetails?.details) {
            this.componentData.product = Array.isArray(this.parsedText?.details)
                ? this.parsedText?.details[0]
                : Array.isArray(this.parsedText?.productDetails?.details)
                ? this.parsedText?.productDetails?.details[0]
                : {};
        }
        return this.componentData;
    }

    /**
     * Processes product variants data.
     * @returns {object} The processed component data.
     */
    processProductVariants() {
        if (this.parsedText?.details || this.parsedText?.productVariants?.details) {
            this.componentData.productVariants = this.parsedText?.details || this.parsedText?.productVariants?.details;
        }
        return this.componentData;
    }

    /**
     * Processes cart summary data.
     * @returns {object} The processed component data.
     */
    processCartSummary() {
        if (this.parsedText?.details || this.parsedText?.cartSummary?.details) {
            this.componentData.cartSummary = this.parsedText?.details || this.parsedText?.cartSummary?.details;
        }
        return this.componentData;
    }

    /**
     * Processes order confirmation data.
     * @returns {object} The processed component data.
     */
    processOrderConfirmation() {
        if (this.parsedText?.details || this.parsedText?.orderConfirmation?.details) {
            this.componentData.orderDetails = this.parsedText?.details || this.parsedText?.orderConfirmation?.details;
        }
        return this.componentData;
    }

    /**
     * Gets the role of the sender from the conversation entry.
     * @returns {string|undefined} The sender's role (e.g., EndUser, Agent, or Chatbot).
     */
    get sender() {
        return this._conversationEntry?.sender?.role;
    }

    /**
     * Determines if the content type is product recommendations.
     * @returns {boolean} True if the content type is 'productRecommendations'; otherwise, false.
     */
    get isProductRecommendations() {
        return this.contentType === CONTENT_TYPES.PRODUCT_RECOMMENDATIONS;
    }

    /**
     * Determines if the content type is product variants.
     * @returns {boolean} True if the content type is 'productVariants'; otherwise, false.
     */
    get isProductVariants() {
        return this.contentType === CONTENT_TYPES.PRODUCT_VARIANTS;
    }

    /**
     * Determines if the content type is product details.
     * @returns {boolean} True if the content type is 'productDetails'; otherwise, false.
     */
    get isProductDetails() {
        return this.contentType === CONTENT_TYPES.PRODUCT_DETAILS;
    }

    /**
     * Determines if the content type is Cart Summary.
     * @returns {boolean} True if the content type is 'cartSummary'; otherwise, false.
     */
    get isCartSummary() {
        return this.contentType === CONTENT_TYPES.CART_SUMMARY;
    }

    /**
     * Determines if the content type is order confirmations.
     * @returns {boolean} True if the content type is 'orderConfirmation'; otherwise, false.
     */
    get isOrderConfirmation() {
        return this.contentType === CONTENT_TYPES.ORDER_CONFIRMATION;
    }

    /**
     * Determines if the content type is order completed.
     * @returns {boolean} True if it is for a completed order; otherwise, false.
     */
    get isOrderCompleted() {
        return this.contentType === CONTENT_TYPES.ORDER_COMPLETED;
    }

    /**
     * Determines if the content is plain rich text (no contentType specified).
     * @returns {boolean} True if contentType is empty; otherwise, false.
     */
    get isRichTextContent() {
        return this.contentType === '';
    }

    /**
     * Determines if the content has structured data (non-empty contentType).
     * @returns {boolean} True if contentType is not empty; otherwise, false.
     */
    get hasStructuredContent() {
        return this.contentType !== '';
    }

    /**
     * Gets the current content type.
     * @returns {string} The current content type.
     */
    getCurrentContentType() {
        return this.contentType;
    }

    /**
     * Gets the current component configuration.
     * @returns {object} The component configuration for the current content type.
     */
    getCurrentComponentConfiguration() {
        return this.getComponentConfig();
    }

    /**
     * Gets the current component name.
     * @returns {string} The component name for the current content type.
     */
    get componentName() {
        return this.getComponentConfig().componentName;
    }

    /**
     * Gets the dynamic component data for the current content type.
     * @returns {object} The processed component data.
     */
    get dynamicComponentData() {
        // Check if componentData is empty (no processed data yet)
        if (!this.componentData || Object.keys(this.componentData).length === 0) {
            this.componentData = {};

            // Process data using the appropriate processor
            const config = this.getComponentConfig();
            if (config.dataProcessor && this[config.dataProcessor]) {
                this[config.dataProcessor]();
            }
        }
        return this.componentData;
    }

    /**
     * Handles the "Add to Cart" button click by sending a predefined text message.
     * @param {CustomEvent} event - Event containing the product name.
     */
    @api
    handleAddToCart(event) {
        const productName = event?.detail;
        if (productName) {
            this.configuration.util.sendTextMessage(`Add ${productName} to cart`);
        }
    }

    /**
     * Handles the "Select Category" button click by sending a predefined text message.
     * @param {CustomEvent} event - Event containing the category name.
     */
    @api
    handleSelectCategory(event) {
        const category = event?.detail;
        if (category) {
            const userQuery = this.userQuery || '';
            const message = categoryRecommendationTextMessageLabel
                .replace('{0}', userQuery)
                .replace('{1}', category.name)
                .replace('{2}', category.id);
            this.configuration.util.sendTextMessage(message);
        }
    }

    /**
     * Handles the "Show Product" button click by sending a predefined text message.
     * @param {CustomEvent} event - Event containing the product name.
     */
    @api
    handleShowProduct(event) {
        if (!this.isCartMgmtSupported) {
            // Traverse up to find the element with data-url
            let entry = event.target;
            while (entry && !entry.dataset.url && entry !== this) {
                entry = entry.parentNode;
            }

            if (entry?.dataset?.url) {
                window.open(entry.dataset.url, '_blank');
            }
        } else {
            const product = event?.detail;
            if (product) {
                const message = productSelectionTextMessageLabel
                    .replace('{0}', product.name)
                    .replace('{1}', product.id);
                this.configuration.util.sendTextMessage(message);
            }
        }
    }

    /**
     * Handles Variant selection button click by sending a predefined text message.
     * @param {CustomEvent} event - Event containing the variant details
     */
    @api
    handleVariantSelection(event) {
        const { name, option } = event?.detail || {};
        if (name && option) {
            this.configuration.util.sendTextMessage(option);
        }
    }

    /**
     * Handles successful completion or failture of express payemnt
     * @param {CustomEvent} event - Event containing the order details
     */
    handlePayment(event) {
        if (event.detail) {
            this.configuration.util.sendTextMessage(`{"orderCompleted": {"orderNumber": "${event.detail}"}}`);
        } else {
            this.configuration.util.sendTextMessage(applePayFailedLabel);
        }
    }

    /**
     * Returns the class name of the message bubble.
     * @returns {string} A space-separated string of class names for the message bubble.
     * @throws Will throw an error if the sender is not a supported participant type.
     */
    get generateMessageBubbleClassname() {
        if (this.isSupportedSender()) {
            return `${MESSAGE_CONTENT_CLASS} ${this.sender}`;
        }
        throw new Error(`Unsupported participant type passed in: ${this.sender}`);
    }

    /**
     * Checks if the sender is one of the supported participant types.
     * @returns {boolean} True if the sender is EndUser, Agent, or Chatbot; otherwise, false.
     */
    isSupportedSender() {
        return PARTICIPANT_TYPES.some((participantType) => this.sender === participantType);
    }

    /**
     * Returns the parsed text content.
     * @returns {string|object} The extracted or parsed message content from the payload.
     */
    get textContent() {
        return this.parsedText;
    }

    /**
     * Returns the succesfully completed order text.
     * @returns {string} The order completion text.
     */
    get orderCompletedText() {
        return applePayCompletedLabel;
    }
}
