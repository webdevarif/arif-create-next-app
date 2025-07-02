// Response code for the API

export default {
    // COMMON
    SUCCESS: "SUCCESS", // success
    ERROR: "ERROR", // error
    UNEXPECTED_ERROR: "UNEXPECTED_ERROR", // unexpected error from the server
    UNAUTHORIZED: "UNAUTHORIZED", // unauthorized

    // AUTHENTICATION
    AUTHENTICATION_REQUIRED: "AUTHENTICATION_REQUIRED", // authentication required

    // DISTRICT
    DISTRICT_FETCH_FAILED: "DISTRICT_FETCH_FAILED", // failed to fetch districts
    DISTRICT_FETCHED: "DISTRICT_FETCHED", // districts fetched successfully
    DISTRICT_FETCH_REQUIRED: "DISTRICT_FETCH_REQUIRED", // districts fetch required

    // ORDER
    ORDER_FETCH_FAILED: "ORDER_FETCH_FAILED",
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

    

    // CLIPBOARD
    CLIPBOARD_COPY_SUCCESS: "CLIPBOARD_COPY_SUCCESS", // clipboard copy success
    CLIPBOARD_COPY_FAILED: "CLIPBOARD_COPY_FAILED", // clipboard copy failed


}