// QuickBooks Online API Types

export interface QBOAuthConfig {
    clientId: string;
    clientSecret: string;
    redirectUri: string;
    environment: 'sandbox' | 'production';
}

export interface QBAccessToken {
    access_token: string;
    refresh_token: string;
    token_type: string;
    expires_in: number;
    x_refresh_token_expires_in: number;
    scope: string;
}

export interface QBCompanyInfo {
    Id: string;
    CompanyName: string;
    LegalName: string;
    CompanyAddr: {
        Line1: string;
        City: string;
        CountrySubDivisionCode: string;
        PostalCode: string;
        Country: string;
    };
    CustomerCommunicationAddr: {
        Line1: string;
        City: string;
        CountrySubDivisionCode: string;
        PostalCode: string;
        Country: string;
    };
    LegalAddr: {
        Line1: string;
        City: string;
        CountrySubDivisionCode: string;
        PostalCode: string;
        Country: string;
    };
    PrimaryPhone: {
        FreeFormNumber: string;
    };
    CompanyStartDate: string;
    FiscalYearStartMonth: string;
    Country: string;
    Email: {
        Address: string;
    };
    WebAddr: {
        URI: string;
    };
    SupportedLanguages: string;
    NameValue: Array<{
        Name: string;
        Value: string;
    }>;
    domain: string;
    sparse: boolean;
    MetaData: {
        CreateTime: string;
        LastUpdatedTime: string;
    };
    SyncToken: string;
}

export interface QBCustomer {
    Id: string;
    SyncToken: string;
    MetaData: {
        CreateTime: string;
        LastUpdatedTime: string;
    };
    Title: string;
    GivenName: string;
    MiddleName: string;
    FamilyName: string;
    Suffix: string;
    FullyQualifiedName: string;
    CompanyName: string;
    DisplayName: string;
    PrintOnCheckName: string;
    Active: boolean;
    PrimaryPhone: {
        FreeFormNumber: string;
    };
    PrimaryEmailAddr: {
        Address: string;
    };
    BillAddr: {
        Id: string;
        Line1: string;
        Line2: string;
        City: string;
        CountrySubDivisionCode: string;
        PostalCode: string;
        Country: string;
        Lat: string;
        Long: string;
    };
    ShipAddr: {
        Id: string;
        Line1: string;
        Line2: string;
        City: string;
        CountrySubDivisionCode: string;
        PostalCode: string;
        Country: string;
        Lat: string;
        Long: string;
    };
    Notes: string;
    Job: boolean;
    BillWithParent: boolean;
    ParentRef: {
        value: string;
    };
    Level: number;
    SalesTermRef: {
        value: string;
    };
    PaymentMethodRef: {
        value: string;
    };
    Taxable: boolean;
    TaxCodeRef: {
        value: string;
    };
    Balance: number;
    BalanceWithJobs: number;
    CurrencyRef: {
        value: string;
        name: string;
    };
    PreferredDeliveryMethod: string;
    IsProject: boolean;
    domain: string;
    sparse: boolean;
}

export interface QBInvoice {
    Id: string;
    SyncToken: string;
    MetaData: {
        CreateTime: string;
        LastUpdatedTime: string;
    };
    CustomField: Array<{
        DefinitionId: string;
        Name: string;
        Type: string;
        StringValue: string;
    }>;
    DocNumber: string;
    TxnDate: string;
    DueDate: string;
    SalesTermRef: {
        value: string;
    };
    CustomerRef: {
        value: string;
        name: string;
    };
    CustomerMemo: {
        value: string;
    };
    BillAddr: {
        Id: string;
        Line1: string;
        Line2: string;
        City: string;
        CountrySubDivisionCode: string;
        PostalCode: string;
        Country: string;
        Lat: string;
        Long: string;
    };
    ShipAddr: {
        Id: string;
        Line1: string;
        Line2: string;
        City: string;
        CountrySubDivisionCode: string;
        PostalCode: string;
        Country: string;
        Lat: string;
        Long: string;
    };
    FreeFormAddress: boolean;
    ShipFromAddr: {
        Id: string;
        Line1: string;
        Line2: string;
        City: string;
        CountrySubDivisionCode: string;
        PostalCode: string;
        Country: string;
        Lat: string;
        Long: string;
    };
    TotalAmt: number;
    HomeTotalAmt: number;
    ApplyTaxAfterDiscount: boolean;
    PrintStatus: string;
    EmailStatus: string;
    BillEmail: {
        Address: string;
    };
    Balance: number;
    HomeBalance: number;
    Deposit: number;
    HomeDeposit: number;
    AllowIPNPayment: boolean;
    AllowOnlinePayment: boolean;
    AllowOnlineCreditCardPayment: boolean;
    AllowOnlineACHPayment: boolean;
    domain: string;
    sparse: boolean;
    Line: Array<{
        Id: string;
        LineNum: number;
        Description: string;
        Amount: number;
        DetailType: string;
        SalesItemLineDetail: {
            ItemRef: {
                value: string;
                name: string;
            };
            UnitPrice: number;
            Qty: number;
            TaxCodeRef: {
                value: string;
            };
        };
    }>;
    TxnTaxDetail: {
        TotalTax: number;
        TaxLine: Array<{
            Amount: number;
            DetailType: string;
            TaxLineDetail: {
                TaxRateRef: {
                    value: string;
                };
                PercentBased: boolean;
                TaxPercent: number;
                NetAmountTaxable: number;
            };
        }>;
    };
}

export interface QBItem {
    Id: string;
    SyncToken: string;
    MetaData: {
        CreateTime: string;
        LastUpdatedTime: string;
    };
    Name: string;
    Description: string;
    Active: boolean;
    FullyQualifiedName: string;
    Taxable: boolean;
    SalesTaxIncluded: boolean;
    UnitPrice: number;
    Type: string;
    IncomeAccountRef: {
        value: string;
        name: string;
    };
    PurchaseDesc: string;
    PurchaseCost: number;
    ExpenseAccountRef: {
        value: string;
        name: string;
    };
    AssetAccountRef: {
        value: string;
        name: string;
    };
    TrackQtyOnHand: boolean;
    QtyOnHand: number;
    InvStartDate: string;
    domain: string;
    sparse: boolean;
}

export interface QBVendor {
    Id: string;
    SyncToken: string;
    MetaData: {
        CreateTime: string;
        LastUpdatedTime: string;
    };
    Title: string;
    GivenName: string;
    MiddleName: string;
    FamilyName: string;
    Suffix: string;
    CompanyName: string;
    DisplayName: string;
    PrintOnCheckName: string;
    Active: boolean;
    PrimaryPhone: {
        FreeFormNumber: string;
    };
    PrimaryEmailAddr: {
        Address: string;
    };
    BillAddr: {
        Id: string;
        Line1: string;
        Line2: string;
        City: string;
        CountrySubDivisionCode: string;
        PostalCode: string;
        Country: string;
        Lat: string;
        Long: string;
    };
    Notes: string;
    Balance: number;
    CurrencyRef: {
        value: string;
        name: string;
    };
    domain: string;
    sparse: boolean;
}

export interface QBQueryResponse<T> {
    QueryResponse: {
        [key: string]: T[];
    } & {
        maxResults?: number;
        startPosition?: number;
    };
    time: string;
}

export interface QBError {
    Fault: {
        Error: Array<{
            Detail: string;
            code: string;
            element: string;
        }>;
        type: string;
    };
    time: string;
}
