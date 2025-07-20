// Response code for the API

const RESPONSE_CODE = {
    // COMMON
    SUCCESS: "SUCCESS", // success
    ERROR: "ERROR", // error
    UNEXPECTED_ERROR: "UNEXPECTED_ERROR", // unexpected error from the server
    UNAUTHORIZED: "UNAUTHORIZED", // unauthorized

    // AUTHENTICATION
    AUTHENTICATION_REQUIRED: "AUTHENTICATION_REQUIRED", // authentication required

    // VALIDATION
    VALIDATION_ERROR: "VALIDATION_ERROR", // validation error

    // EXTERNAL API
    EXTERNAL_API_ERROR: "EXTERNAL_API_ERROR", // external API error

    // DISTRICT
    DISTRICT_FETCH_FAILED: "DISTRICT_FETCH_FAILED", // failed to fetch districts
    DISTRICT_FETCHED: "DISTRICT_FETCHED", // districts fetched successfully
    DISTRICT_FETCH_REQUIRED: "DISTRICT_FETCH_REQUIRED", // districts fetch required

    // ORDER
    ORDER_FETCH_FAILED: "ORDER_FETCH_FAILED",
    ORDER_FETCH_SUCCESS: "ORDER_FETCH_SUCCESS", // orders fetched successfully
    ORDER_ADDED_SUCCESS: "ORDER_ADDED_SUCCESS", // order added successfully
    ORDER_ADDED_FAILED: "ORDER_ADDED_FAILED", // failed to add order
    ORDER_INVALID_ID: "ORDER_INVALID_ID", // invalid order id
    ORDER_NOT_FOUND: "ORDER_NOT_FOUND", // order not found
    ORDER_ALREADY_EXISTS: "ORDER_ALREADY_EXISTS", // order already exists with this order id
    ORDER_INVALID_TOTAL_PRICE: "ORDER_INVALID_TOTAL_PRICE", // invalid total price must be a positive number
    ORDER_UPDATED_SUCCESS: "ORDER_UPDATED_SUCCESS", // order updated successfully
    ORDER_UPDATED_FAILED: "ORDER_UPDATED_FAILED", // failed to update order
    ORDER_DELETED_SUCCESS: "ORDER_DELETED_SUCCESS", // order deleted successfully
    ORDER_DELETED_FAILED: "ORDER_DELETED_FAILED", // failed to delete order
    ORDER_BULK_DELETED_SUCCESS: "ORDER_BULK_DELETED_SUCCESS", // order bulk deleted successfully
    ORDER_BULK_DELETED_FAILED: "ORDER_BULK_DELETED_FAILED", // failed to delete order bulk
    ORDER_BULK_IDS_REQUIRED: "ORDER_BULK_IDS_REQUIRED", // order bulk ids required
    ORDER_INVALID_PHONE: "ORDER_INVALID_PHONE", // invalid phone number
    ORDER_INVALID_NAME: "ORDER_INVALID_NAME", // invalid name
    ORDER_INVALID_ALTERNATIVE_PHONE: "ORDER_INVALID_ALTERNATIVE_PHONE", // invalid alternative phone number

    // STORE
    STORE_CREATION_FAILED: "STORE_CREATION_FAILED", // failed to create store
    STORE_CREATION_SUCCESS: "STORE_CREATION_SUCCESS", // store created successfully
    STORE_INVALID_ID: "STORE_INVALID_ID", // invalid store id
    STORE_INVALID_URL: "STORE_INVALID_URL", // invalid url provided
    STORE_INVALID_API_KEY: "STORE_INVALID_API_KEY", // invalid api key
    STORE_API_KEY_REQUIRED: "STORE_API_KEY_REQUIRED", // api key required
    STORE_FETCH_FAILED: "STORE_FETCH_FAILED", // failed to fetch stores
    STORE_NOT_FOUND: "STORE_NOT_FOUND", // store not found
    STORE_CONNECTION_FAILED: "STORE_CONNECTION_FAILED", // failed to connect to store
    STORE_CONNECTION_SUCCESS: "STORE_CONNECTION_SUCCESS", // store connected successfully
    CONNECTION_CHECK_FAILED: "CONNECTION_CHECK_FAILED", // connection check failed
    STORE_API_KEY_MISMATCH: "STORE_API_KEY_MISMATCH", // store api key mismatch
    STORE_DOMAIN_ALREADY_EXISTS: "STORE_DOMAIN_ALREADY_EXISTS", // store domain already exists
    STORE_UPDATE_SUCCESS: "STORE_UPDATE_SUCCESS", // store updated successfully
    STORE_UPDATE_FAILED: "STORE_UPDATE_FAILED", // failed to update store
    STORE_DELETION_SUCCESS: "STORE_DELETION_SUCCESS", // store deleted successfully
    STORE_DELETION_FAILED: "STORE_DELETION_FAILED", // failed to delete store
    STORE_URL_OR_API_KEY_MISSING: "STORE_URL_OR_API_KEY_MISSING", // store url or api key missing
    STORE_INVALID_URL_OR_API_KEY: "STORE_INVALID_URL_OR_API_KEY", // store url or api key invalid
    STORE_NOT_VERIFIED: "STORE_NOT_VERIFIED", // store is not verified
    STORE_NOT_OWNER: "STORE_NOT_OWNER", // you are not the owner of this store
    STORE_OWNER_REQUIRED: "STORE_OWNER_REQUIRED", // store owner is required
    STORE_SETTINGS_FETCH_SUCCESS: "STORE_SETTINGS_FETCH_SUCCESS", // store settings fetched successfully
    STORE_SETTINGS_FETCH_FAILED: "STORE_SETTINGS_FETCH_FAILED", // failed to fetch store settings
    STORE_SETTINGS_UPDATE_SUCCESS: "STORE_SETTINGS_UPDATE_SUCCESS", // store settings updated successfully
    STORE_SETTINGS_UPDATE_FAILED: "STORE_SETTINGS_UPDATE_FAILED", // failed to update store settings
    
    STORE_API_KEY_REGENERATION_SUCCESS: "STORE_API_KEY_REGENERATION_SUCCESS", // api key regenerated successfully
    STORE_API_KEY_REGENERATION_FAILED: "STORE_API_KEY_REGENERATION_FAILED", // failed to regenerate api key
    STORE_API_KEY_GENERATION_FAILED: "STORE_API_KEY_GENERATION_FAILED", // failed to generate api key
    STORE_API_KEY_GENERATED_SUCCESSFULLY: "STORE_API_KEY_GENERATED_SUCCESSFULLY", // api key generated successfully
    STORE_API_KEY_VERIFICATION_FAILED: "STORE_API_KEY_VERIFICATION_FAILED", // failed to verify api key
    STORE_API_KEY_VERIFIED: "STORE_API_KEY_VERIFIED", // api key verified
    STORE_API_KEY_VERIFICATION_REQUIRED: "STORE_API_KEY_VERIFICATION_REQUIRED", // api key verification required

    // CUSTOMER
    CUSTOMER_ADDED_SUCCESS: "CUSTOMER_ADDED_SUCCESS", // customer added successfully
    CUSTOMER_ADDED_FAILED: "CUSTOMER_ADDED_FAILED", // failed to add customer
    CUSTOMER_FETCH_FAILED: "CUSTOMER_FETCH_FAILED", // failed to fetch customer
    CUSTOMER_FETCH_SUCCESS: "CUSTOMER_FETCH_SUCCESS", // customer fetched successfully
    CUSTOMER_FETCH_REQUIRED: "CUSTOMER_FETCH_REQUIRED", // customer fetch required
    CUSTOMER_NOT_FOUND: "CUSTOMER_NOT_FOUND", // customer not found
    CUSTOMER_INVALID_PHONE: "CUSTOMER_INVALID_PHONE", // invalid phone number
    CUSTOMER_INVALID_ID: "CUSTOMER_INVALID_ID", // invalid customer id
    CUSTOMER_PHONE_REQUIRED: "CUSTOMER_PHONE_REQUIRED", // phone number is required
    CUSTOMER_STORE_REQUIRED: "CUSTOMER_STORE_REQUIRED", // store id is required
    CUSTOMER_BILLING_ADDRESS_REQUIRED: "CUSTOMER_BILLING_ADDRESS_REQUIRED", // billing address is required
    CUSTOMER_BILLING_STATE_REQUIRED: "CUSTOMER_BILLING_STATE_REQUIRED", // billing state is required
    CUSTOMER_ALREADY_EXISTS: "CUSTOMER_ALREADY_EXISTS", // customer already exists
    CUSTOMER_DELETED_SUCCESS: "CUSTOMER_DELETED_SUCCESS", // customer deleted successfully
    CUSTOMER_DELETED_FAILED: "CUSTOMER_DELETED_FAILED", // failed to delete customer
    CUSTOMER_BULK_DELETED_SUCCESS: "CUSTOMER_BULK_DELETED_SUCCESS", // customers bulk deleted successfully
    CUSTOMER_BULK_DELETED_FAILED: "CUSTOMER_BULK_DELETED_FAILED", // failed to delete customers bulk
    CUSTOMER_UPDATED_SUCCESS: "CUSTOMER_UPDATED_SUCCESS", // customer updated successfully
    CUSTOMER_UPDATED_FAILED: "CUSTOMER_UPDATED_FAILED", // failed to update customer

    // BLACKLIST
    BLACKLIST_ADDED_SUCCESS: "BLACKLIST_ADDED_SUCCESS", // blacklist added successfully
    BLACKLIST_ADDED_FAILED: "BLACKLIST_ADDED_FAILED", // failed to add blacklist
    BLACKLIST_FETCH_FAILED: "BLACKLIST_FETCH_FAILED", // failed to fetch blacklist
    BLACKLIST_FETCH_SUCCESS: "BLACKLIST_FETCH_SUCCESS", // blacklist fetched successfully
    BLACKLIST_NOT_FOUND: "BLACKLIST_NOT_FOUND", // blacklist not found
    BLACKLIST_ALREADY_EXISTS: "BLACKLIST_ALREADY_EXISTS", // blacklist already exists
    BLACKLIST_REMOVED_SUCCESS: "BLACKLIST_REMOVED_SUCCESS", // blacklist removed successfully
    BLACKLIST_REMOVED_FAILED: "BLACKLIST_REMOVED_FAILED", // failed to remove blacklist
    BLACKLIST_BULK_REMOVED_SUCCESS: "BLACKLIST_BULK_REMOVED_SUCCESS", // blacklist bulk removed successfully
    BLACKLIST_BULK_REMOVED_FAILED: "BLACKLIST_BULK_REMOVED_FAILED", // failed to remove blacklist bulk
    BLACKLIST_BULK_IDS_REQUIRED: "BLACKLIST_BULK_IDS_REQUIRED", // blacklist bulk ids required
    BLACKLIST_PHONE_REQUIRED: "BLACKLIST_PHONE_REQUIRED", // phone number required for blacklist
    BLACKLIST_INVALID_PHONE: "BLACKLIST_INVALID_PHONE", // invalid phone number for blacklist
    BLACKLIST_UPDATED_SUCCESS: "BLACKLIST_UPDATED_SUCCESS", // blacklist updated successfully
    BLACKLIST_UPDATED_FAILED: "BLACKLIST_UPDATED_FAILED", // failed to update blacklist

    // OTP
    OTP_SENT_SUCCESS: "OTP_SENT_SUCCESS", // OTP sent successfully
    OTP_SENT_FAILED: "OTP_SENT_FAILED", // failed to send OTP
    OTP_VERIFIED_SUCCESS: "OTP_VERIFIED_SUCCESS", // OTP verified successfully
    OTP_VERIFIED_FAILED: "OTP_VERIFIED_FAILED", // failed to verify OTP
    OTP_INVALID: "OTP_INVALID", // invalid OTP code
    OTP_EXPIRED: "OTP_EXPIRED", // OTP expired
    OTP_RATE_LIMITED: "OTP_RATE_LIMITED", // OTP rate limited
    OTP_MAX_ATTEMPTS_EXCEEDED: "OTP_MAX_ATTEMPTS_EXCEEDED", // maximum OTP attempts exceeded
    OTP_PHONE_REQUIRED: "OTP_PHONE_REQUIRED", // phone number required for OTP
    OTP_PURPOSE_REQUIRED: "OTP_PURPOSE_REQUIRED", // purpose required for OTP
    OTP_CODE_REQUIRED: "OTP_CODE_REQUIRED", // OTP code required

    // COURIER
    COURIER_ORDER_CREATED_SUCCESS: "COURIER_ORDER_CREATED_SUCCESS", // courier order created successfully
    COURIER_ORDER_CREATED_FAILED: "COURIER_ORDER_CREATED_FAILED", // failed to create courier order
    COURIER_BULK_ORDER_CREATED_SUCCESS: "COURIER_BULK_ORDER_CREATED_SUCCESS", // bulk courier orders created successfully
    COURIER_BULK_ORDER_CREATED_FAILED: "COURIER_BULK_ORDER_CREATED_FAILED", // failed to create bulk courier orders
    COURIER_TRACKING_FETCHED_SUCCESS: "COURIER_TRACKING_FETCHED_SUCCESS", // courier tracking fetched successfully
    COURIER_TRACKING_FETCHED_FAILED: "COURIER_TRACKING_FETCHED_FAILED", // failed to fetch courier tracking
    COURIER_DATA_UPDATED_SUCCESS: "COURIER_DATA_UPDATED_SUCCESS", // courier data updated successfully
    COURIER_DATA_UPDATED_FAILED: "COURIER_DATA_UPDATED_FAILED", // failed to update courier data
    COURIER_DATA_FETCHED_SUCCESS: "COURIER_DATA_FETCHED_SUCCESS", // courier data fetched successfully
    COURIER_DATA_FETCHED_FAILED: "COURIER_DATA_FETCHED_FAILED", // failed to fetch courier data
    COURIER_CUSTOMER_NOT_FOUND: "COURIER_CUSTOMER_NOT_FOUND", // customer not found for courier data

    // AI
    AI_RISK_ASSESSMENT_SUCCESS: "AI_RISK_ASSESSMENT_SUCCESS", // AI risk assessment completed successfully
    AI_RISK_ASSESSMENT_FAILED: "AI_RISK_ASSESSMENT_FAILED", // failed to complete AI risk assessment
    AI_SERVICE_NOT_CONFIGURED: "AI_SERVICE_NOT_CONFIGURED", // AI service not configured
    AI_API_REQUEST_FAILED: "AI_API_REQUEST_FAILED", // AI API request failed

    // PRODUCT
    PRODUCT_SEARCH_SUCCESS: "PRODUCT_SEARCH_SUCCESS", // product search completed successfully
    PRODUCT_SEARCH_FAILED: "PRODUCT_SEARCH_FAILED", // failed to search products
    PRODUCT_STORE_NOT_CONFIGURED: "PRODUCT_STORE_NOT_CONFIGURED", // store not configured for product search
    PRODUCT_STORE_TIMEOUT: "PRODUCT_STORE_TIMEOUT", // store request timeout
    PRODUCT_STORE_ERROR: "PRODUCT_STORE_ERROR", // store returned error

    // AUTH
    AUTH_USER_CREATED_SUCCESS: "AUTH_USER_CREATED_SUCCESS", // user created successfully
    AUTH_USER_CREATED_FAILED: "AUTH_USER_CREATED_FAILED", // failed to create user
    AUTH_USER_EXISTS: "AUTH_USER_EXISTS", // user already exists
    AUTH_USER_NOT_FOUND: "AUTH_USER_NOT_FOUND", // user not found
    AUTH_PASSWORD_COMPARISON_FAILED: "AUTH_PASSWORD_COMPARISON_FAILED", // password comparison failed
    AUTH_PASSWORD_HASH_FAILED: "AUTH_PASSWORD_HASH_FAILED", // password hashing failed

    // CLIPBOARD
    CLIPBOARD_COPY_SUCCESS: "CLIPBOARD_COPY_SUCCESS", // clipboard copy success
    CLIPBOARD_COPY_FAILED: "CLIPBOARD_COPY_FAILED", // clipboard copy failed


    // ABANDONED CART
    ABANDONED_CART_UPDATED_SUCCESS: "ABANDONED_CART_UPDATED_SUCCESS", // abandoned cart updated successfully
    ABANDONED_CART_UPDATED_FAILED: "ABANDONED_CART_UPDATED_FAILED", // failed to update abandoned cart
    ABANDONED_CART_CREATED_SUCCESS: "ABANDONED_CART_CREATED_SUCCESS", // abandoned cart created successfully
    ABANDONED_CART_CREATED_FAILED: "ABANDONED_CART_CREATED_FAILED", // failed to create abandoned cart
    ABANDONED_CART_FETCH_FAILED: "ABANDONED_CART_FETCH_FAILED", // failed to fetch abandoned cart
    ABANDONED_CART_FETCH_SUCCESS: "ABANDONED_CART_FETCH_SUCCESS", // abandoned cart fetched successfully
    ABANDONED_CART_FETCH_REQUIRED: "ABANDONED_CART_FETCH_REQUIRED", // abandoned cart fetch required
    ABANDONED_CART_NOT_FOUND: "ABANDONED_CART_NOT_FOUND", // abandoned cart not found
    ABANDONED_CART_INVALID_ID: "ABANDONED_CART_INVALID_ID", // invalid abandoned cart id
    ABANDONED_CART_INVALID_PHONE: "ABANDONED_CART_INVALID_PHONE", // invalid phone number for abandoned cart
    ABANDONED_CART_INVALID_NAME: "ABANDONED_CART_INVALID_NAME", // invalid name for abandoned cart
    ABANDONED_CART_INVALID_EMAIL: "ABANDONED_CART_INVALID_EMAIL", // invalid email for abandoned cart
    ABANDONED_CART_INVALID_STATUS: "ABANDONED_CART_INVALID_STATUS", // invalid status for abandoned cart
    ABANDONED_CART_INVALID_CART_DATA: "ABANDONED_CART_INVALID_CART_DATA", // invalid cart data for abandoned cart

    // PLAN CHANGE REQUEST
    PLAN_REQUEST_CREATED_SUCCESS: "PLAN_REQUEST_CREATED_SUCCESS", // plan change request created successfully
    PLAN_REQUEST_CREATED_FAILED: "PLAN_REQUEST_CREATED_FAILED", // failed to create plan change request
    PLAN_REQUEST_ALREADY_EXISTS: "PLAN_REQUEST_ALREADY_EXISTS", // user already has a pending request
    PLAN_REQUEST_FETCHED_SUCCESS: "PLAN_REQUEST_FETCHED_SUCCESS", // plan change requests fetched successfully
    PLAN_REQUEST_FETCHED_FAILED: "PLAN_REQUEST_FETCHED_FAILED", // failed to fetch plan change requests
    PLAN_REQUEST_NOT_FOUND: "PLAN_REQUEST_NOT_FOUND", // plan change request not found
    PLAN_REQUEST_PROCESSED_SUCCESS: "PLAN_REQUEST_PROCESSED_SUCCESS", // plan change request processed successfully
    PLAN_REQUEST_PROCESSED_FAILED: "PLAN_REQUEST_PROCESSED_FAILED", // failed to process plan change request
    PLAN_REQUEST_ALREADY_PROCESSED: "PLAN_REQUEST_ALREADY_PROCESSED", // request has already been processed
    PLAN_REQUEST_CANCELLED_SUCCESS: "PLAN_REQUEST_CANCELLED_SUCCESS", // plan change request cancelled successfully
    PLAN_REQUEST_CANCELLED_FAILED: "PLAN_REQUEST_CANCELLED_FAILED", // failed to cancel plan change request
    PLAN_REQUEST_CANNOT_CANCEL: "PLAN_REQUEST_CANNOT_CANCEL", // cannot cancel a processed request
    PLAN_REQUEST_STATS_FETCHED_SUCCESS: "PLAN_REQUEST_STATS_FETCHED_SUCCESS", // plan change request stats fetched successfully
    PLAN_REQUEST_STATS_FETCHED_FAILED: "PLAN_REQUEST_STATS_FETCHED_FAILED", // failed to fetch plan change request stats

    // SUBSCRIPTION & ACCOUNT
    ACCOUNT_PENDING_APPROVAL: "ACCOUNT_PENDING_APPROVAL", // account is pending approval
    SUBSCRIPTION_LIMIT_EXCEEDED: "SUBSCRIPTION_LIMIT_EXCEEDED", // subscription limit exceeded
    SUBSCRIPTION_FEATURE_NOT_AVAILABLE: "SUBSCRIPTION_FEATURE_NOT_AVAILABLE", // subscription feature not available
    STORE_LIMIT_EXCEEDED: "STORE_LIMIT_EXCEEDED", // store limit exceeded
    ORDER_LIMIT_EXCEEDED: "ORDER_LIMIT_EXCEEDED", // order limit exceeded
    CUSTOMER_LIMIT_EXCEEDED: "CUSTOMER_LIMIT_EXCEEDED", // customer limit exceeded
    OTP_LIMIT_EXCEEDED: "OTP_LIMIT_EXCEEDED", // OTP limit exceeded
};

export default RESPONSE_CODE;