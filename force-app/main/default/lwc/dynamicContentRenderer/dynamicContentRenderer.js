/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
import { api, LightningElement } from 'lwc';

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
});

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

    /** @type {Array<object>} */
    productVariants = [];

    /** @type {object} */
    productDetails = {};

    /** @type {object} */
    cartSummary = {};

    /** @type {Array<object>} */
    orderDetails = [];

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

            if (typeof this.staticText?.text === 'string') {
                try {
                    this.parsedText = JSON.parse(
                        this.staticText.text
                            .replace('```json', '')
                            .replace('```', '')
                            .replaceAll('\\[', '[')
                            .replaceAll('\\]', ']')
                    );
                    this.contentType = this.parsedText?.contentType || '';
                    if (!Object.values(CONTENT_TYPES).includes(this.contentType)) {
                        this.parsedText = this.staticText?.text;
                    }
                } catch (error) {
                    console.error('Failed to parse staticText:', error);
                    this.parsedText = this.staticText?.text;
                }
            } else {
                this.parsedText = this.staticText?.text;
            }

            if (this.isProductRecommendations && this.parsedText?.productsDetails) {
                this.productData = this.parsedText.productsDetails.products;
                this.productsDescription = this.parsedText.productsDetails.description;
            }

            if (this.isProductRecommendations && this.parsedText?.categoryDetails) {
                this.categoryData = this.parsedText.categoryDetails.categories;
                this.categoriesDescription = this.parsedText.categoryDetails.description;
            }

            if (this.isProductVariants && this.parsedText?.details) {
                this.productVariants = this.parsedText.details;
            }

            if (this.isProductDetails && this.parsedText?.details) {
                this.productDetails = this.parsedText.details;
            }

            if (this.isCartSummary && this.parsedText?.details) {
                this.cartSummary = this.parsedText.details;
            }

            if (this.isOrderConfirmation) {
                this.orderDetails = JSON.parse(this.parsedText).b2cOrderConfirmationDetailsActionResult;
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
        this.cartSummary = {};
        this.entryPayload = {};
        this.staticText = undefined;
        this.parsedText = '';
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
        try {
            return !!JSON.parse(this.parsedText).b2cOrderConfirmationDetailsActionResult;
        } catch (error) {
            return false;
        }
    }

    /**
     * Determines if the content type is order completed.
     * @returns {boolean} True if it is for a completed order; otherwise, false.
     */
    get isOrderCompleted() {
        try {
            return !!JSON.parse(this.parsedText).paymentConfirmed;
        } catch (error) {
            return false;
        }
    }

    /**
     * Determines if the content is plain rich text (no contentType specified).
     * @returns {boolean} True if contentType is empty; otherwise, false.
     */
    get isRichTextContent() {
        return this.contentType === '';
    }

    /**
     * Handles the "Add to Cart" button click by sending a predefined text message.
     * @param {CustomEvent} event - Event containing the product name.
     */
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
    handleSelectCategory(event) {
        const categoryName = event?.detail;
        if (categoryName) {
            this.configuration.util.sendTextMessage(`Show more ${categoryName}`);
        }
    }

    /**
     * Handles the "Show Product" button click by sending a predefined text message.
     * @param {CustomEvent} event - Event containing the product name.
     */
    handleShowProduct(event) {
        const productName = event?.detail;
        if (productName) {
            this.configuration.util.sendTextMessage(`Show ${productName}`);
        }
    }

    /**
     * Handles Variant selection button click by sending a predefined text message.
     * @param {CustomEvent} event - Event containing the variant details
     */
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
            this.configuration.util.sendTextMessage(`{"paymentConfirmed": {"orderNumber": "${event.detail}"}}`);
        } else {
            this.configuration.util.sendTextMessage('Apple Pay failed');
        }

        // `I paid for order ${evt.data.payload.orderID} with Apple Pay using email ${evt.data.payload.email}`]
        // 'I canceled Apple Pay'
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
        return 'Paid with Apple Pay';
    }
}
