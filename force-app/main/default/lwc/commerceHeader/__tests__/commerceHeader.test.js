import { createElement } from 'lwc';
import CommerceHeader from 'c/commerceHeader';
import { MESSAGING_EVENT } from 'lightningsnapin/eventStore';

// Mock the event store module
jest.mock('lightningsnapin/eventStore', () => ({
    MESSAGING_EVENT: {
        UPDATE_HEADER_TEXT: 'UPDATE_HEADER_TEXT',
        PARTICIPANT_JOINED: 'PARTICIPANT_JOINED',
        PARTICIPANT_LEFT: 'PARTICIPANT_LEFT',
        REQUEST_TRANSCRIPT: 'REQUEST_TRANSCRIPT',
        MENU_ITEM_SELECTED: 'MENU_ITEM_SELECTED',
        CLOSE_CONVERSATION: 'CLOSE_CONVERSATION',
        MINIMIZE_BUTTON_CLICK: 'MINIMIZE_BUTTON_CLICK',
        CLOSE_CONTAINER: 'CLOSE_CONTAINER'
    },
    dispatchMessagingEvent: jest.fn(),
    assignMessagingEventHandler: jest.fn()
}));

describe('c-commerce-header', () => {
    afterEach(() => {
        // Clear all mocks after each test
        jest.clearAllMocks();
    });

    it('renders with default values', () => {
        // Create component
        const element = createElement('c-commerce-header', {
            is: CommerceHeader
        });
        document.body.appendChild(element);

        // Verify default values
        expect(element.headerText).toBe('Chatting with Agent');
        expect(element.menuClass).toBe('slds-dropdown-trigger slds-dropdown-trigger_click');
        expect(element.chatbotOptionsMenu).toEqual([]);
    });

    describe('Authentication Context', () => {
        it('returns true for authenticated context', () => {
            const element = createElement('c-commerce-header', {
                is: CommerceHeader
            });
            element.configuration = {
                embeddedServiceMessagingChannel: {
                    authMode: 'Auth'
                }
            };
            document.body.appendChild(element);

            expect(element.isAuthenticatedContext).toBe(true);
        });

        it('returns false for unauthenticated context', () => {
            const element = createElement('c-commerce-header', {
                is: CommerceHeader
            });
            element.configuration = {
                embeddedServiceMessagingChannel: {
                    authMode: 'UnAuth'
                }
            };
            document.body.appendChild(element);

            expect(element.isAuthenticatedContext).toBe(false);
        });
    });

    describe('Transcript Request', () => {
        it('enables transcript request when conditions are met', () => {
            const element = createElement('c-commerce-header', {
                is: CommerceHeader
            });
            element.conversationStatus = 'OPEN';
            element.configuration = {
                transcript: {
                    allowTranscriptDownload: true
                }
            };
            document.body.appendChild(element);

            expect(element.isRequestTranscriptionEnabled).toBe(true);
        });

        it('disables transcript request when conversation not started', () => {
            const element = createElement('c-commerce-header', {
                is: CommerceHeader
            });
            element.conversationStatus = 'NOT_STARTED';
            element.configuration = {
                transcript: {
                    allowTranscriptDownload: true
                }
            };
            document.body.appendChild(element);

            expect(element.isRequestTranscriptionEnabled).toBe(false);
        });

        it('disables transcript request when download not allowed', () => {
            const element = createElement('c-commerce-header', {
                is: CommerceHeader
            });
            element.conversationStatus = 'OPEN';
            element.configuration = {
                transcript: {
                    allowTranscriptDownload: false
                }
            };
            document.body.appendChild(element);

            expect(element.isRequestTranscriptionEnabled).toBe(false);
        });
    });

    describe('Menu Interactions', () => {
        let element;

        beforeEach(() => {
            element = createElement('c-commerce-header', {
                is: CommerceHeader
            });
            document.body.appendChild(element);
        });

        it('toggles menu open state', () => {
            // Initial state
            expect(element.menuClass).toBe('slds-dropdown-trigger slds-dropdown-trigger_click');

            // Open menu
            element.onMenuButtonClick();
            expect(element.menuClass).toBe('slds-dropdown-trigger slds-dropdown-trigger_click slds-is-open');

            // Close menu
            element.onMenuButtonClick();
            expect(element.menuClass).toBe('slds-dropdown-trigger slds-dropdown-trigger_click');
        });

        it('handles request transcript click', () => {
            const { dispatchMessagingEvent } = require('lightningsnapin/eventStore');
            
            element.onRequestTranscriptClick();
            
            expect(dispatchMessagingEvent).toHaveBeenCalledWith(
                MESSAGING_EVENT.REQUEST_TRANSCRIPT,
                {}
            );
            expect(element.menuClass).toBe('slds-dropdown-trigger slds-dropdown-trigger_click');
        });

        it('handles menu option click', () => {
            const { dispatchMessagingEvent } = require('lightningsnapin/eventStore');
            const mockOption = {
                optionIdentifier: 'test-option',
                title: 'Test Option'
            };
            element.chatbotOptionsMenu = [mockOption];

            const mockEvent = {
                currentTarget: {
                    value: 'test-option'
                }
            };

            element.onMenuOptionClick(mockEvent);

            expect(dispatchMessagingEvent).toHaveBeenCalledWith(
                MESSAGING_EVENT.MENU_ITEM_SELECTED,
                { selectedOption: mockOption }
            );
            expect(element.menuClass).toBe('slds-dropdown-trigger slds-dropdown-trigger_click');
        });
    });

    describe('End Chat', () => {
        it('ends authenticated session', () => {
            const element = createElement('c-commerce-header', {
                is: CommerceHeader
            });
            element.configuration = {
                embeddedServiceMessagingChannel: {
                    authMode: 'Auth'
                },
                util: {
                    endSession: jest.fn()
                }
            };
            document.body.appendChild(element);

            element.onEndChatClick();

            expect(element.configuration.util.endSession).toHaveBeenCalled();
            expect(element.menuClass).toBe('slds-dropdown-trigger slds-dropdown-trigger_click');
        });

        it('dispatches close conversation for unauthenticated session', () => {
            const { dispatchMessagingEvent } = require('lightningsnapin/eventStore');
            const element = createElement('c-commerce-header', {
                is: CommerceHeader
            });
            element.configuration = {
                embeddedServiceMessagingChannel: {
                    authMode: 'UnAuth'
                }
            };
            document.body.appendChild(element);

            element.onEndChatClick();

            expect(dispatchMessagingEvent).toHaveBeenCalledWith(
                MESSAGING_EVENT.CLOSE_CONVERSATION,
                {}
            );
            expect(element.menuClass).toBe('slds-dropdown-trigger slds-dropdown-trigger_click');
        });
    });

    describe('Minimize Button', () => {
        it('minimizes window when conversation is open', () => {
            const { dispatchMessagingEvent } = require('lightningsnapin/eventStore');
            const element = createElement('c-commerce-header', {
                is: CommerceHeader
            });
            element.conversationStatus = 'OPEN';
            document.body.appendChild(element);

            element.onMinimizeButtonClick();

            expect(dispatchMessagingEvent).toHaveBeenCalledWith(
                MESSAGING_EVENT.MINIMIZE_BUTTON_CLICK,
                {}
            );
        });

        it('closes container when conversation is closed', () => {
            const { dispatchMessagingEvent } = require('lightningsnapin/eventStore');
            const element = createElement('c-commerce-header', {
                is: CommerceHeader
            });
            element.conversationStatus = 'CLOSED';
            document.body.appendChild(element);

            element.onMinimizeButtonClick();

            expect(dispatchMessagingEvent).toHaveBeenCalledWith(
                MESSAGING_EVENT.CLOSE_CONTAINER,
                {}
            );
        });
    });

    describe('Event Handlers', () => {
        it('updates header text on UPDATE_HEADER_TEXT event', () => {
            const { assignMessagingEventHandler } = require('lightningsnapin/eventStore');
            const element = createElement('c-commerce-header', {
                is: CommerceHeader
            });
            document.body.appendChild(element);

            // Simulate connectedCallback
            element.connectedCallback();

            // Get the handler for UPDATE_HEADER_TEXT
            const updateTextHandler = assignMessagingEventHandler.mock.calls.find(
                call => call[0] === MESSAGING_EVENT.UPDATE_HEADER_TEXT
            )[1];

            // Call the handler
            updateTextHandler({ text: 'New Header Text' });

            expect(element.headerText).toBe('New Header Text');
        });

        it('updates chatbot options on PARTICIPANT_JOINED event', () => {
            const { assignMessagingEventHandler } = require('lightningsnapin/eventStore');
            const element = createElement('c-commerce-header', {
                is: CommerceHeader
            });
            document.body.appendChild(element);

            element.connectedCallback();

            const participantJoinedHandler = assignMessagingEventHandler.mock.calls.find(
                call => call[0] === MESSAGING_EVENT.PARTICIPANT_JOINED
            )[1];

            const newOptions = [
                { optionIdentifier: 'opt1', title: 'Option 1' },
                { optionIdentifier: 'opt2', title: 'Option 2' }
            ];

            participantJoinedHandler({ options: newOptions });

            expect(element.chatbotOptionsMenu).toEqual(newOptions);
        });

        it('clears chatbot options on PARTICIPANT_LEFT event', () => {
            const { assignMessagingEventHandler } = require('lightningsnapin/eventStore');
            const element = createElement('c-commerce-header', {
                is: CommerceHeader
            });
            document.body.appendChild(element);

            element.connectedCallback();

            const participantLeftHandler = assignMessagingEventHandler.mock.calls.find(
                call => call[0] === MESSAGING_EVENT.PARTICIPANT_LEFT
            )[1];

            // Set some initial options
            element.chatbotOptionsMenu = [
                { optionIdentifier: 'opt1', title: 'Option 1' }
            ];

            participantLeftHandler();

            expect(element.chatbotOptionsMenu).toEqual([]);
        });
    });
}); 