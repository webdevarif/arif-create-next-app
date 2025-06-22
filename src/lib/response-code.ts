// Response code for the API

export default {
    // COMMON
    SUCCESS: "SUCCESS", // success
    ERROR: "ERROR", // error
    UNEXPECTED_ERROR: "UNEXPECTED_ERROR", // unexpected error

    // AUTHENTICATION
    AUTHENTICATION_REQUIRED: "AUTHENTICATION_REQUIRED", // authentication required

    // DISTRICT
    DISTRICT_FETCH_FAILED: "DISTRICT_FETCH_FAILED", // failed to fetch districts
    DISTRICT_FETCHED: "DISTRICT_FETCHED", // districts fetched successfully
    DISTRICT_FETCH_REQUIRED: "DISTRICT_FETCH_REQUIRED", // districts fetch required

    // ORDER
    ORDER_FETCH_FAILED: "ORDER_FETCH_FAILED",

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
    STORE_DOMAIN_ALREADY_EXISTS: "STORE_DOMAIN_ALREADY_EXISTS", // store domain already exists
    STORE_UPDATE_SUCCESS: "STORE_UPDATE_SUCCESS", // store updated successfully
    STORE_UPDATE_FAILED: "STORE_UPDATE_FAILED", // failed to update store
    STORE_DELETION_SUCCESS: "STORE_DELETION_SUCCESS", // store deleted successfully
    STORE_DELETION_FAILED: "STORE_DELETION_FAILED", // failed to delete store
    STORE_URL_OR_API_KEY_MISSING: "STORE_URL_OR_API_KEY_MISSING", // store url or api key missing
    
    STORE_API_KEY_REGENERATION_SUCCESS: "STORE_API_KEY_REGENERATION_SUCCESS", // api key regenerated successfully
    STORE_API_KEY_REGENERATION_FAILED: "STORE_API_KEY_REGENERATION_FAILED", // failed to regenerate api key
    STORE_API_KEY_GENERATION_FAILED: "STORE_API_KEY_GENERATION_FAILED", // failed to generate api key
    STORE_API_KEY_GENERATED_SUCCESSFULLY: "STORE_API_KEY_GENERATED_SUCCESSFULLY", // api key generated successfully
    STORE_API_KEY_VERIFICATION_FAILED: "STORE_API_KEY_VERIFICATION_FAILED", // failed to verify api key
    STORE_API_KEY_VERIFIED: "STORE_API_KEY_VERIFIED", // api key verified
    STORE_API_KEY_VERIFICATION_REQUIRED: "STORE_API_KEY_VERIFICATION_REQUIRED", // api key verification required
}