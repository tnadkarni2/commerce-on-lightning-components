/*
 * Copyright (c) 2025, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 * For full license text, see the LICENSE file in the repo
 * root or https://opensource.org/licenses/apache-2-0/
 */
export const mockProduct = {
    id: '25697499M',
    name: 'Pleated Jacket.',

    description: 'This mini-print jacket with seaming detail and two front pockets is a wardrobe completer.',
    slugUrl: 'https://www.phased-launch-testing.com/mini-print-jacket/25591116M.html?lang=en_US',
    features: ['Comfortable and stylish.', 'Sweet casual flat.', 'Cutout detail.'],
    price: {
        current: 149.99,
        original: 199.99,
        currencyCode: 'USD',
    },
    productImageGroups: [
        {
            images: [
                {
                    link: 'https://zzeu-052.dx.commercecloud.salesforce.com/on/demandware.static/-/Sites-apparel-m-catalog/default/dwac124d9c/images/large/PG.10215243.JJ493XX.BZ.jpg',
                    title: 'Novelty Stitch Belted Cardigan, Chino',
                },
            ],
            viewType: 'large',
        },
        {
            images: [
                {
                    link: 'https://edge.disstg.commercecloud.salesforce.com/dw/image/v2/ZZEU_052/on/demandware.static/-/Sites-apparel-m-catalog/default/dw49636be1/images/large/PG.10206928.JJ1ANA1.PZ.jpg?sw=768&q=60',
                    title: 'Novelty Stitch Belted Cardigan, Chino',
                },
                {
                    link: 'https://edge.disstg.commercecloud.salesforce.com/dw/image/v2/ZZEU_052/on/demandware.static/-/Sites-apparel-m-catalog/default/dw62781f2f/images/large/PG.10206928.JJ1ANA1.BZ.jpg?sw=680&q=60',
                    title: 'Novelty Stitch Belted Cardigan, Chino',
                },
            ],
            variationAttributes: [
                {
                    id: 'color',
                    values: [
                        {
                            value: 'JJI15XX',
                        },
                    ],
                },
            ],
            viewType: 'large',
        },
        {
            images: [
                {
                    link: 'https://zzeu-052.dx.commercecloud.salesforce.com/on/demandware.static/-/Sites-apparel-m-catalog/default/dwaf088cc2/images/large/PG.10215243.JJ0NLB9.PZ.jpg',
                    title: 'Novelty Stitch Belted Cardigan, ',
                },
                {
                    link: 'https://zzeu-052.dx.commercecloud.salesforce.com/on/demandware.static/-/Sites-apparel-m-catalog/default/dw0d79f319/images/large/PG.10215243.JJ0NLB9.BZ.jpg',
                    title: 'Novelty Stitch Belted Cardigan, ',
                },
            ],
            variationAttributes: [
                {
                    id: 'color',
                    values: [
                        {
                            value: 'JJ169XX',
                        },
                    ],
                },
            ],
            viewType: 'large',
        },
    ],
    variationAttributes: [
        {
            id: 'color',
            name: 'Color',
            selected: 'JJ169XX',
            options: [
                {
                    label: 'Black',
                    value: 'JJ169XX',
                },
                {
                    label: 'White',
                    value: 'JJI15XX',
                },
            ],
        },
        {
            id: 'size',
            name: 'Size',
            selected: '006',
            options: [
                {
                    label: '6',
                    value: '006',
                },
                {
                    label: '8',
                    value: '008',
                },
                {
                    label: '9',
                    value: '009',
                },
                {
                    label: '10',
                    value: '010',
                },
            ],
        },
    ],
    variantMatrix: [
        {
            productId: '701644387853M',
            color: 'JJ169XX',
            size: '006',
            orderable: true,
            price: {
                current: 147.99,
                original: 199.99,
                currencyCode: 'USD',
            },
        },
        {
            productId: '701644387853M',
            color: 'JJ169XX',
            size: '008',
            orderable: true,
            price: {
                current: 142.99,
                original: 199.99,
                currencyCode: 'USD',
            },
        },
        {
            productId: '701644387854M',
            color: 'JJI15XX',
            size: '006',
            orderable: true,
            price: {
                current: 159.99,
                original: 209.99,
                currencyCode: 'USD',
            },
        },
        {
            productId: '701644387854M',
            color: 'JJI15XX',
            size: '008',
            orderable: true,
            price: {
                current: 168.99,
                original: 219.99,
                currencyCode: 'USD',
            },
        },
        {
            productId: '701644387854M',
            color: 'JJI15XX',
            size: '010',
            orderable: false,
            price: {
                current: 159.99,
                original: 209.99,
                currencyCode: 'USD',
            },
        },
        {
            productId: '701644387854M',
            color: 'JJI15XX',
            size: '009',
            orderable: false,
            price: {
                current: 168.99,
                original: 219.99,
                currencyCode: 'USD',
            },
        },
    ],
};
