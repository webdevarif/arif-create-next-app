next-fast-courier/
├── 📁 src/
│   ├── 📁 core/                                  # Core Business Logic
│   │   ├── Order.ts                              //Order entity with business logic, validation, calculations
│   │   ├── Customer.ts                           //Customer entity with profile, segmentation, history
│   │   ├── Store.ts                              //Store entity with connection, platform integration
│   │   ├── Product.ts                            //Product entity with inventory, pricing, variants
│   │   ├── OrderService.ts                       //Order business logic, workflow, notifications
│   │   ├── CustomerService.ts                    //Customer business logic, management, analytics
│   │   ├── StoreService.ts                       //Store business logic, integration, health checks
│   │   ├── NotificationService.ts                //Email, SMS, webhook notifications
│   │   ├── ValidationService.ts                  //Business validation, data integrity checks
│   │   └── DatabaseService.ts                    //Database operations, caching, queries
│   ├── 📁 components/                            # Reusable Components
│   │   ├── 📁 ui/                                # Base UI Components
│   │   │   ├── Button.tsx                        //Reusable button with variants, loading, icons
│   │   │   ├── Input.tsx                         //Reusable input with validation, formatting
│   │   │   ├── Table.tsx                         //Reusable table with sorting, pagination, filters
│   │   │   ├── Modal.tsx                         //Reusable modal with backdrop, animations
│   │   │   ├── Form.tsx                          //Reusable form with validation, submission
│   │   │   ├── Card.tsx                          //Reusable card with header, content, actions
│   │   │   ├── Select.tsx                        //Reusable select with search, multi-select
│   │   │   ├── DatePicker.tsx                    //Reusable date picker with range, formatting
│   │   │   ├── FileUpload.tsx                    //Reusable file upload with preview, validation
│   │   │   └── Loading.tsx                       //Reusable loading states, skeletons
│   │   ├── 📁 business/                          # Business Components
│   │   │   ├── OrderCard.tsx                     //Order display with status, actions, details
│   │   │   ├── CustomerCard.tsx                  //Customer profile with info, stats, actions
│   │   │   ├── StoreCard.tsx                     //Store status with connection, metrics, actions
│   │   │   ├── OrderForm.tsx                     //Order creation form with products, customer
│   │   │   ├── CustomerForm.tsx                  //Customer creation/editing form
│   │   │   ├── StoreForm.tsx                     //Store creation/editing form
│   │   │   ├── OrderTable.tsx                    //Orders table with filters, actions, export
│   │   │   ├── CustomerTable.tsx                 //Customers table with search, filters, actions
│   │   │   └── StoreTable.tsx                    //Stores table with status, actions, metrics
│   │   └── 📁 layout/                            # Layout Components
│   │       ├── AppLayout.tsx                     //Main app layout with navigation
│   │       ├── DashboardLayout.tsx               //Dashboard layout with sidebar
│   │       ├── AuthLayout.tsx                    //Authentication layout
│   │       └── PageLayout.tsx                    //Page layout with breadcrumbs, actions
│   ├── 📁 hooks/                                 # Custom Hooks
│   │   ├── useApi.ts                             //Generic API hook with caching, error handling
│   │   ├── useForm.ts                            //Form hook with validation, submission
│   │   ├── useTable.ts                           //Table hook with sorting, filtering, pagination
│   │   ├── useModal.ts                           //Modal hook with state management
│   │   ├── useToast.ts                           //Toast notification hook
│   │   ├── useLocalStorage.ts                    //Local storage hook with persistence
│   │   ├── useOrders.ts                          //Orders data hook with CRUD operations
│   │   ├── useCustomers.ts                       //Customers data hook with search, filters
│   │   └── useStores.ts                          //Stores data hook with management
│   ├── 📁 utils/                                 # Utility Functions
│   │   ├── api.ts                                //API utilities, request/response handling
│   │   ├── validation.ts                         //Validation utilities, schemas, rules
│   │   ├── formatting.ts                         //Data formatting, dates, currency, phone
│   │   ├── helpers.ts                            //Helper functions, common utilities
│   │   ├── constants.ts                          //App constants, configuration
│   │   └── types.ts                              //TypeScript types, interfaces
│   ├── 📁 config/                                # Configuration
│   │   ├── database.ts                           //Database configuration, connection
│   │   ├── api.ts                                //API configuration, endpoints, auth
│   │   ├── features.ts                           //Feature flags, settings
│   │   └── integrations.ts                       //External service configurations
│   ├── 📁 tests/                                 # Tests
│   │   ├── core.test.ts                          //Core business logic tests
│   │   ├── components.test.ts                    //Component tests
│   │   ├── hooks.test.ts                         //Hook tests
│   │   └── utils.test.ts                         //Utility function tests
│   └── 📁 docs/                                  # Documentation
│       ├── api.md                                //API documentation
│       ├── components.md                         //Component documentation
│       └── setup.md                              //Setup and development guide
├── 📁 public/                                    # Static files
├── 📁 prisma/                                    # Database schema
├── package.json
├── tsconfig.json
└── README.md