declare const tools: {
    functionDeclarations: ({
        name: string;
        description: string;
        parameters: {
            type: any;
            properties: {
                path: {
                    type: any;
                    description?: never;
                };
                content?: never;
                searchText?: never;
                replaceText?: never;
                Oldpath?: never;
                Newpath?: never;
                number?: never;
            };
            required: string[];
        };
    } | {
        name: string;
        description: string;
        parameters: {
            type: any;
            properties: {
                path: {
                    type: any;
                    description?: never;
                };
                content: {
                    type: any;
                    description: string;
                };
                searchText?: never;
                replaceText?: never;
                Oldpath?: never;
                Newpath?: never;
                number?: never;
            };
            required: string[];
        };
    } | {
        name: string;
        description: string;
        parameters?: never;
    } | {
        name: string;
        description: string;
        parameters: {
            type: any;
            properties: {
                path: {
                    type: any;
                    description: string;
                };
                searchText: {
                    type: any;
                    description: string;
                };
                replaceText: {
                    type: any;
                    description: string;
                };
                content?: never;
                Oldpath?: never;
                Newpath?: never;
                number?: never;
            };
            required: string[];
        };
    } | {
        name: string;
        description: string;
        parameters: {
            type: any;
            properties: {
                Oldpath: {
                    type: any;
                    description: string;
                };
                Newpath: {
                    type: any;
                    description: string;
                };
                path?: never;
                content?: never;
                searchText?: never;
                replaceText?: never;
                number?: never;
            };
            required?: never;
        };
    } | {
        name: string;
        description: string;
        parameters: {
            type: any;
            properties: {
                path: {
                    type: any;
                    description: string;
                };
                content?: never;
                searchText?: never;
                replaceText?: never;
                Oldpath?: never;
                Newpath?: never;
                number?: never;
            };
            required: string[];
        };
    } | {
        name: string;
        description: string;
        parameters: {
            type: any;
            properties: {
                path: {
                    type: any;
                    description: string;
                };
                number: {
                    type: any;
                    description: string;
                };
                content?: never;
                searchText?: never;
                replaceText?: never;
                Oldpath?: never;
                Newpath?: never;
            };
            required: string[];
        };
    })[];
}[];
export { tools };
//# sourceMappingURL=Tools.d.ts.map