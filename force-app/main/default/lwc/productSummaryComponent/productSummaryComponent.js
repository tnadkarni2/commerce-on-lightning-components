import { LightningElement, api } from 'lwc';

export default class ProductSummaryComponent extends LightningElement {
    @api item;

    get imageUrl() {
        return this.item?.imageUrl;
    }

    get name() {
        return this.item?.name;
    }

    get facets() {
        return this.item?.facets || [];
    }

    get quantity() {
        return this.item?.quantity;
    }

    get formattedPrice() {
        return this.item?.formattedPrice;
    }
} 