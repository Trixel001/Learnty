// Modern text manipulation utilities to replace deprecated document.execCommand

export interface SelectionInfo {
    startNode: Node;
    endNode: Node;
    startOffset: number;
    endOffset: number;
    text: string;
}

export const getSelectionInfo = (): SelectionInfo | null => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;

    const range = selection.getRangeAt(0);
    return {
        startNode: range.startContainer,
        endNode: range.endContainer,
        startOffset: range.startOffset,
        endOffset: range.endOffset,
        text: selection.toString()
    };
};

export const insertText = (text: string, replace: boolean = false): void => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);

    if (replace && !selection.isCollapsed) {
        // Replace selected text
        range.deleteContents();
    } else if (replace && selection.isCollapsed) {
        // Insert at cursor position
        range.deleteContents();
    }

    const textNode = document.createTextNode(text);
    range.insertNode(textNode);

    // Move cursor after inserted text
    range.setStartAfter(textNode);
    range.setEndAfter(textNode);
    selection.removeAllRanges();
    selection.addRange(range);
};

export const insertHTML = (html: string): void => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);

    // Delete current selection if any
    if (!selection.isCollapsed) {
        range.deleteContents();
    }

    // Create a fragment with the HTML content
    const template = document.createElement('template');
    template.innerHTML = html;
    const fragment = template.content;

    range.insertNode(fragment);

    // Move cursor to end of inserted content
    const lastNode = template.content.lastChild;
    if (lastNode) {
        const lastRange = document.createRange();
        lastRange.setStartAfter(lastNode);
        lastRange.setEndAfter(lastNode);
        selection.removeAllRanges();
        selection.addRange(lastRange);
    }
};

export const toggleBold = (): void => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);

    // Check if selection is within a bold element
    let isBold = false;
    let node: Node | null = range.startContainer;

    while (node && node !== range.commonAncestorContainer) {
        if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as Element;
            if (element.tagName === 'B' || element.tagName === 'STRONG') {
                isBold = true;
                break;
            }
            // Check for inline styles
            const computedStyle = window.getComputedStyle(element);
            if (computedStyle.fontWeight === 'bold' || parseInt(computedStyle.fontWeight) >= 700) {
                isBold = true;
                break;
            }
        }
        node = node.parentNode;
    }

    if (isBold) {
        // Remove bold
        unwrapTag(range, ['B', 'STRONG']);
        removeInlineStyle(range, 'font-weight', 'bold');
    } else {
        // Add bold
        wrapSelectionWithTag(range, 'strong');
    }
};

export const toggleItalic = (): void => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);

    // Check if selection is within an italic element
    let isItalic = false;
    let node: Node | null = range.startContainer;

    while (node && node !== range.commonAncestorContainer) {
        if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as Element;
            if (element.tagName === 'I' || element.tagName === 'EM') {
                isItalic = true;
                break;
            }
            // Check for inline styles
            const computedStyle = window.getComputedStyle(element);
            if (computedStyle.fontStyle === 'italic') {
                isItalic = true;
                break;
            }
        }
        node = node.parentNode;
    }

    if (isItalic) {
        // Remove italic
        unwrapTag(range, ['I', 'EM']);
        removeInlineStyle(range, 'font-style', 'italic');
    } else {
        // Add italic
        wrapSelectionWithTag(range, 'em');
    }
};

const wrapSelectionWithTag = (range: Range, tagName: string): void => {
    const wrapper = document.createElement(tagName);
    try {
        range.surroundContents(wrapper);
    } catch (e) {
        // If surroundContents fails, use a different approach
        const fragment = range.extractContents();
        wrapper.appendChild(fragment);
        range.insertNode(wrapper);
    }
};

const unwrapTag = (range: Range, tagNames: string[]): void => {
    let node: Node | null = range.startContainer;

    while (node && node !== range.commonAncestorContainer) {
        if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as Element;
            if (tagNames.includes(element.tagName)) {
                const parent = element.parentNode;
                if (parent) {
                    while (element.firstChild) {
                        parent.insertBefore(element.firstChild, element);
                    }
                    parent.removeChild(element);
                }
                break;
            }
        }
        node = node.parentNode;
    }
};

const removeInlineStyle = (range: Range, property: string, value: string): void => {
    let node: Node | null = range.startContainer;

    while (node && node !== range.commonAncestorContainer) {
        if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as HTMLElement;
            const style = element.style;
            if (style.getPropertyValue(property) === value ||
                (property === 'font-weight' && style.getPropertyValue(property) === 'bold')) {
                style.removeProperty(property);
                // Remove the element if it has no other styles
                if (style.length === 0 && element.attributes.length === 1) {
                    const parent = element.parentNode;
                    if (parent) {
                        while (element.firstChild) {
                            parent.insertBefore(element.firstChild, element);
                        }
                        parent.removeChild(element);
                    }
                }
                break;
            }
        }
        node = node.parentNode;
    }
};

export const isSelectionEmpty = (): boolean => {
    const selection = window.getSelection();
    return !selection || selection.isCollapsed || selection.toString().length === 0;
};

export const getSelectedText = (): string => {
    const selection = window.getSelection();
    return selection ? selection.toString() : '';
};