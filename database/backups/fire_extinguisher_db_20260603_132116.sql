--
-- PostgreSQL database dump
--

-- Dumped from database version 16.9
-- Dumped by pg_dump version 16.9

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: ExtinguisherSize; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."ExtinguisherSize" AS ENUM (
    'LB_2_5',
    'LB_5',
    'LB_9',
    'LB_12',
    'LB_2_5'
);


--
-- Name: ExtinguisherStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."ExtinguisherStatus" AS ENUM (
    'ACTIVE',
    'EXPIRED',
    'MAINTENANCE',
    'DECOMMISSIONED'
);


--
-- Name: ExtinguisherType; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."ExtinguisherType" AS ENUM (
    'WATER',
    'CO2',
    'FOAM',
    'DRY_CHEMICAL'
);


--
-- Name: InspectionStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."InspectionStatus" AS ENUM (
    'PENDING',
    'COMPLETED',
    'OVERDUE',
    'CANCELLED'
);


--
-- Name: OrderStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."OrderStatus" AS ENUM (
    'PENDING',
    'APPROVED',
    'REJECTED',
    'DELIVERED'
);


--
-- Name: Role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."Role" AS ENUM (
    'ADMIN',
    'INSPECTOR',
    'USER'
);


--
-- Name: Theme; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."Theme" AS ENUM (
    'LIGHT',
    'DARK'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


--
-- Name: activity_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.activity_logs (
    id text NOT NULL,
    user_id text,
    action text NOT NULL,
    entity_type text,
    entity_id text,
    details text,
    metadata jsonb,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: cart_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cart_items (
    id text NOT NULL,
    user_id text NOT NULL,
    extinguisher_id text NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: email_otps; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.email_otps (
    id text NOT NULL,
    email text NOT NULL,
    code text NOT NULL,
    purpose text NOT NULL,
    expires_at timestamp(3) without time zone NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: fire_extinguishers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.fire_extinguishers (
    id text NOT NULL,
    serial_number text NOT NULL,
    location text NOT NULL,
    type public."ExtinguisherType" NOT NULL,
    size public."ExtinguisherSize" NOT NULL,
    installation_date timestamp(3) without time zone NOT NULL,
    expiry_date timestamp(3) without time zone NOT NULL,
    status public."ExtinguisherStatus" DEFAULT 'ACTIVE'::public."ExtinguisherStatus" NOT NULL,
    description text,
    building text,
    floor text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    is_for_sale boolean DEFAULT false NOT NULL,
    low_stock_threshold integer DEFAULT 5 NOT NULL,
    product_name text,
    stock_quantity integer DEFAULT 0 NOT NULL,
    unit_price double precision DEFAULT 0 NOT NULL
);


--
-- Name: inspections; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inspections (
    id text NOT NULL,
    extinguisher_id text NOT NULL,
    inspector_id text NOT NULL,
    scheduled_date timestamp(3) without time zone NOT NULL,
    scheduled_time text NOT NULL,
    completed_date timestamp(3) without time zone,
    status public."InspectionStatus" DEFAULT 'PENDING'::public."InspectionStatus" NOT NULL,
    notes text,
    result text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    requested_by_id text
);


--
-- Name: maintenance_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.maintenance_logs (
    id text NOT NULL,
    extinguisher_id text NOT NULL,
    performed_by_id text NOT NULL,
    action_taken text NOT NULL,
    maintenance_date timestamp(3) without time zone NOT NULL,
    issues_identified text,
    notes text,
    recommendations text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id text NOT NULL,
    user_id text NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    type text DEFAULT 'INFO'::text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    link text,
    metadata jsonb
);


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_items (
    id text NOT NULL,
    order_id text NOT NULL,
    extinguisher_id text NOT NULL,
    quantity integer NOT NULL,
    unit_price double precision NOT NULL
);


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    id text NOT NULL,
    order_number text NOT NULL,
    customer_id text NOT NULL,
    status public."OrderStatus" DEFAULT 'PENDING'::public."OrderStatus" NOT NULL,
    total_amount double precision DEFAULT 0 NOT NULL,
    remarks text,
    admin_remarks text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id text NOT NULL,
    first_name text NOT NULL,
    last_name text NOT NULL,
    email text NOT NULL,
    password text NOT NULL,
    role public."Role" DEFAULT 'USER'::public."Role" NOT NULL,
    phone text,
    avatar text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    theme_preference public."Theme" DEFAULT 'LIGHT'::public."Theme" NOT NULL,
    email_verified boolean DEFAULT false NOT NULL
);


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
5c60f6d5-eed3-4097-8a24-227fda62bf54	3515a2950b2578f7050b20b9d852450133af575e87973ab0b87520070e58b752	2026-06-03 10:27:52.689037+03	20260603072752_init	\N	\N	2026-06-03 10:27:52.606486+03	1
ccd04a23-ea4c-46d9-9b2c-cd9eb3022814	2b071bc107401aaefeac61778f2aa3822f38193ce539648dae9e04bdc80dcae4	2026-06-03 12:12:39.081445+03	20260603091238_add_activity_logs	\N	\N	2026-06-03 12:12:39.005302+03	1
79ff9633-f6f6-42a9-95fb-dcbbc8b66f81	660712ef09d0b8ae2171b5ef9dae904f0de3add1decc8d2901b98beaf6a69d1e	2026-06-03 12:38:53.55465+03	20260603093853_orders_cart_theme	\N	\N	2026-06-03 12:38:53.472241+03	1
a5146c1e-c0c1-4efb-b65b-d406a42ecc99	27a9b2081d4de308a0b49765ab687b3d918dd9b20a87bdd6631bf64e2d76e2ea	2026-06-03 13:14:38.327071+03	20260603120000_otp_roles_size	\N	\N	2026-06-03 13:14:38.172684+03	1
\.


--
-- Data for Name: activity_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.activity_logs (id, user_id, action, entity_type, entity_id, details, metadata, created_at) FROM stdin;
16942ee1-98d7-4163-bd34-1c31ed6d7a6b	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 09:21:55.072
57f64093-7d1c-4171-add1-900249066385	3afce3f4-3881-400d-b488-974911b5ca84	EXTINGUISHER_CREATED	FireExtinguisher	79e575b6-3d92-4445-97fb-035e857b5e13	Registered extinguisher EX 12	\N	2026-06-03 09:22:40.754
a2cfad92-36fc-4dca-af6e-2611dcd2a350	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	compliance report exported as PDF	{"reportType": "compliance"}	2026-06-03 09:23:17.808
590c4b76-1bb6-46eb-9a13-2c1a7e093740	3afce3f4-3881-400d-b488-974911b5ca84	USER_ACCOUNT_CREATED	User	b9b7b706-cb9e-46f1-a729-14cd7e51ca20	Admin created USER account for whenever67e@gmail.com	{"role": "USER", "createdUserId": "b9b7b706-cb9e-46f1-a729-14cd7e51ca20"}	2026-06-03 09:23:59.776
cac0e659-112e-4014-8559-4010c954a434	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGOUT	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged out: mukundwaa35@gmail.com	\N	2026-06-03 09:24:15.099
5911d59c-b5ca-48ff-a76d-6d4ec601a39e	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 09:29:09.797
59a4f677-0df6-4596-adac-c2d7f0c62145	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 09:46:18.494
3b377863-97c6-4831-80ed-80b4331ce4ef	3afce3f4-3881-400d-b488-974911b5ca84	PROFILE_UPDATED	User	3afce3f4-3881-400d-b488-974911b5ca84	User updated profile information	\N	2026-06-03 09:46:24.579
19f9708e-c9e9-4da1-ab74-6e944f205cf8	3afce3f4-3881-400d-b488-974911b5ca84	PROFILE_UPDATED	User	3afce3f4-3881-400d-b488-974911b5ca84	User updated profile information	\N	2026-06-03 09:46:29.425
a6aada7e-2c6e-48d5-8b55-535911b00aee	3afce3f4-3881-400d-b488-974911b5ca84	EXTINGUISHER_CREATED	FireExtinguisher	b5dcbe1e-5231-41e9-830f-ac3ad5673a4e	Registered extinguisher ex121	\N	2026-06-03 09:48:06.685
935bf830-a2c6-4bbc-bb21-523ede66418c	3afce3f4-3881-400d-b488-974911b5ca84	INSPECTION_SCHEDULED	Inspection	dc9c2949-2af6-48ff-96c7-200e9cb31019	Inspection scheduled for ex121	\N	2026-06-03 09:48:48.763
62f2665c-68ea-4617-8b04-929b199399a1	3afce3f4-3881-400d-b488-974911b5ca84	MAINTENANCE_LOGGED	MaintenanceLog	5dca3b3f-f87d-4a34-a747-5d67b5c163f6	Maintenance logged for FE-004-2022: DONE	\N	2026-06-03 09:49:39.602
0521792f-e0d8-4857-a13b-55b64273430f	3afce3f4-3881-400d-b488-974911b5ca84	PROFILE_UPDATED	User	3afce3f4-3881-400d-b488-974911b5ca84	User updated profile information	\N	2026-06-03 09:49:52.61
79067b91-6e6c-4e9d-b03d-813bcaf6acfc	3afce3f4-3881-400d-b488-974911b5ca84	PROFILE_UPDATED	User	3afce3f4-3881-400d-b488-974911b5ca84	User updated profile information	\N	2026-06-03 09:49:53.434
d0432a97-719c-4e6b-a746-062f1de37867	3afce3f4-3881-400d-b488-974911b5ca84	PROFILE_UPDATED	User	3afce3f4-3881-400d-b488-974911b5ca84	User updated profile information	\N	2026-06-03 09:49:55.602
3091d798-fd58-40a9-bd45-171b6f1f4915	3afce3f4-3881-400d-b488-974911b5ca84	PROFILE_UPDATED	User	3afce3f4-3881-400d-b488-974911b5ca84	User updated profile information	\N	2026-06-03 09:49:56.994
c2ade78a-9177-4013-989d-e63c9664faa4	3afce3f4-3881-400d-b488-974911b5ca84	PROFILE_UPDATED	User	3afce3f4-3881-400d-b488-974911b5ca84	User updated profile information	\N	2026-06-03 09:49:57.497
ac4c8ef3-c368-4e20-aa75-c18316b7cf92	3afce3f4-3881-400d-b488-974911b5ca84	PROFILE_UPDATED	User	3afce3f4-3881-400d-b488-974911b5ca84	User updated profile information	\N	2026-06-03 09:49:57.952
4590630c-1068-4cc9-9b4d-a8cf49d0819f	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	compliance report exported as PDF	{"reportType": "compliance"}	2026-06-03 09:50:30.016
507db6e5-24a5-4d45-9d58-20801ffa6157	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGOUT	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged out: mukundwaa35@gmail.com	\N	2026-06-03 09:51:20.226
95e77d9d-99d8-4dbc-b816-9bc0d4ba8bc0	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 09:51:23.806
19db8095-3614-498c-969a-c2043d58bfcf	3afce3f4-3881-400d-b488-974911b5ca84	INSPECTOR_ACCOUNT_CREATED	User	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	Admin created INSPECTOR account for isharagold3@gmail.com	{"role": "INSPECTOR", "createdUserId": "f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79"}	2026-06-03 09:53:30.292
e614fba1-485c-41b9-825d-b632f43c8f8d	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGOUT	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged out: mukundwaa35@gmail.com	\N	2026-06-03 09:57:13.874
79a8f0ec-1180-4d79-aaa1-424525bfcc7a	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 09:58:18.094
de417b21-7e19-4d67-8ecf-57d7c57900dd	423ef014-2bd2-4f48-8316-e74f57e5092f	USER_LOGIN	User	423ef014-2bd2-4f48-8316-e74f57e5092f	User logged in: user@tzwltd.com	\N	2026-06-03 10:00:40.026
34734da5-0510-49eb-8607-bbc0c28d54d3	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 10:02:30.157
067ca96d-04b4-4fec-923f-284bc43ee0ff	3afce3f4-3881-400d-b488-974911b5ca84	USER_ACCOUNT_CREATED	User	711ddfa2-14db-41e5-84f3-a6a144abbbf6	Admin created USER account for verifyapi_1780480950210@test.com	{"role": "USER", "createdUserId": "711ddfa2-14db-41e5-84f3-a6a144abbbf6"}	2026-06-03 10:02:33.304
a0f8f855-72e9-4bb4-b915-08668410aaf5	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 10:03:23.397
3a0bd590-9d3a-4d23-9a11-866881ee9ec7	3afce3f4-3881-400d-b488-974911b5ca84	PASSWORD_RESET_BY_ADMIN	User	711ddfa2-14db-41e5-84f3-a6a144abbbf6	Admin reset password for verifyapi_1780480950210@test.com	\N	2026-06-03 10:03:38.745
1c990cf3-3a74-4f19-afc1-d0c946967f20	3afce3f4-3881-400d-b488-974911b5ca84	PASSWORD_RESET_BY_ADMIN	User	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	Admin reset password for isharagold3@gmail.com	\N	2026-06-03 10:03:44.839
f91ba062-9cc9-4429-936f-07348be4f955	\N	USER_LOGIN	User	711ddfa2-14db-41e5-84f3-a6a144abbbf6	User logged in: verifyapi_1780480950210@test.com	\N	2026-06-03 10:02:33.625
3220e5dd-ec9e-4ef9-adf1-3ba4acb9653e	\N	USER_LOGIN	User	711ddfa2-14db-41e5-84f3-a6a144abbbf6	User logged in: verifyapi_1780480950210@test.com	\N	2026-06-03 10:02:33.971
6886d80e-b8b9-4394-8f69-e79106336bd8	3afce3f4-3881-400d-b488-974911b5ca84	USER_DELETED	User	711ddfa2-14db-41e5-84f3-a6a144abbbf6	Admin deleted user verifyapi_1780480950210@test.com	\N	2026-06-03 10:05:50.483
b783baea-5072-4096-a689-6df66c7556ee	3afce3f4-3881-400d-b488-974911b5ca84	PASSWORD_RESET_BY_ADMIN	User	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	Admin reset password for isharagold3@gmail.com; email sent: true	\N	2026-06-03 10:07:24.155
b1dcf8e8-e039-4f72-b69b-405075db4cd5	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	USER_LOGIN	User	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	User logged in: isharagold3@gmail.com	\N	2026-06-03 10:07:55.076
e2fec899-e959-4ece-bec6-fc7254c14212	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	PROFILE_UPDATED	User	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	User updated profile information	\N	2026-06-03 10:08:27.185
3dd27f00-d350-41f1-80cf-2170bb0e815f	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	USER_LOGOUT	User	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	User logged out: isharagold3@gmail.com	\N	2026-06-03 10:09:09.844
122fdfb1-144f-4b8b-b6c8-1a86bcf4e2dc	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	USER_LOGIN	User	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	User logged in: isharagold3@gmail.com	\N	2026-06-03 10:18:31.159
4597a0d0-4819-47e1-be39-109cf3c5a2aa	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	USER_LOGOUT	User	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	User logged out: isharagold3@gmail.com	\N	2026-06-03 10:18:36.723
0f8a5efe-15e4-40c5-b7f9-0f045c8f006b	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 10:18:58.151
67a59c3b-e363-45c3-9893-fa0ff1cb00e8	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGOUT	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged out: mukundwaa35@gmail.com	\N	2026-06-03 10:20:47.418
61fea9ad-cb17-4783-8fdd-82afd1df6865	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 10:21:59.051
3cf70976-d955-4f6a-bf68-a82e06b47f92	3afce3f4-3881-400d-b488-974911b5ca84	USER_DELETED	User	b9b7b706-cb9e-46f1-a729-14cd7e51ca20	Admin deleted user whenever67e@gmail.com	\N	2026-06-03 10:22:11.302
8c4c378e-6a9f-44e6-bb4c-9b06b96883bb	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGOUT	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged out: mukundwaa35@gmail.com	\N	2026-06-03 10:22:13.601
61a2e464-1796-4708-ba58-63678d89f907	82525eaa-8b1b-4cf8-87ed-18da79f233a8	EMAIL_VERIFIED	User	82525eaa-8b1b-4cf8-87ed-18da79f233a8	Email verified: whenever67e@gmail.com	\N	2026-06-03 10:23:45.085
19e8e750-f9c8-4a91-8aa8-077c4cf067a0	82525eaa-8b1b-4cf8-87ed-18da79f233a8	ORDER_SUBMITTED	Order	4a0e5710-f6ae-4b69-867d-b811e1e4c008	Order #ORD-MPXX5NFD-PP83 submitted	\N	2026-06-03 10:24:08.823
c33cd1e6-2112-45a9-86a6-e483a5f45dd4	82525eaa-8b1b-4cf8-87ed-18da79f233a8	USER_LOGOUT	User	82525eaa-8b1b-4cf8-87ed-18da79f233a8	User logged out: whenever67e@gmail.com	\N	2026-06-03 10:24:16.624
452cdac9-e74c-49c7-9188-55fb0e501a11	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 10:24:19.966
379aecc2-c3f8-42bb-bd19-2c40e37b6f01	3afce3f4-3881-400d-b488-974911b5ca84	ORDER_APPROVED	Order	4a0e5710-f6ae-4b69-867d-b811e1e4c008	Order #ORD-MPXX5NFD-PP83 APPROVED	\N	2026-06-03 10:24:27.817
42c9da6c-bb95-44f4-9ab1-93a6887a2c47	3afce3f4-3881-400d-b488-974911b5ca84	ORDER_DELIVERED	Order	4a0e5710-f6ae-4b69-867d-b811e1e4c008	Order #ORD-MPXX5NFD-PP83 DELIVERED	\N	2026-06-03 10:24:33.228
af486564-ffe3-48ce-a63e-8b32bfb584b6	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 10:41:21.904
a5b3ade0-022c-4846-bc86-c80fcc50bee5	\N	USER_LOGOUT	User	62c98bc2-b309-4ea0-9fea-29d17bb855d6	User logged out: admin@tzwltd.com	\N	2026-06-03 09:38:58.046
4fc5208a-a788-4f1c-b746-24b8f4984f1a	\N	USER_LOGOUT	User	62c98bc2-b309-4ea0-9fea-29d17bb855d6	User logged out: admin@tzwltd.com	\N	2026-06-03 09:38:58.066
1112768c-c089-468e-995a-41ad61b9312c	\N	USER_LOGIN	User	62c98bc2-b309-4ea0-9fea-29d17bb855d6	User logged in: admin@tzwltd.com	\N	2026-06-03 10:40:23.097
d604ede0-c2e8-4841-b09a-20f50a07098b	\N	USER_LOGOUT	User	62c98bc2-b309-4ea0-9fea-29d17bb855d6	User logged out: admin@tzwltd.com	\N	2026-06-03 10:40:29.668
346e5952-e9d7-4079-8990-29b7d7d2c2a3	\N	USER_LOGIN	User	62c98bc2-b309-4ea0-9fea-29d17bb855d6	User logged in: admin@tzwltd.com	\N	2026-06-03 10:40:58.414
2f083ef1-67e1-49aa-ae4b-3d552152bb37	\N	USER_LOGOUT	User	62c98bc2-b309-4ea0-9fea-29d17bb855d6	User logged out: admin@tzwltd.com	\N	2026-06-03 10:41:01.007
61a99d76-da82-46d6-afb6-2c8851720610	3afce3f4-3881-400d-b488-974911b5ca84	USER_DELETED	User	62c98bc2-b309-4ea0-9fea-29d17bb855d6	Admin deleted user admin@tzwltd.com	\N	2026-06-03 10:41:29.748
27e71ae2-289f-496a-bb4e-323fdec5f40a	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	maintenance report exported as PDF	{"reportType": "maintenance"}	2026-06-03 10:42:14.263
cc658add-7db7-40fb-a7ae-75db832aacb4	3afce3f4-3881-400d-b488-974911b5ca84	INSPECTION_SCHEDULED	Inspection	c44ee423-0446-4255-b1bb-46040e2379c0	Inspection scheduled for EX 12	\N	2026-06-03 10:43:07.51
ba9a5c70-996f-4c52-bce9-f85f3b7c4efb	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	USER_LOGIN	User	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	User logged in: isharagold3@gmail.com	\N	2026-06-03 10:43:36.156
f751dcc8-14b7-4de1-a613-08827cf661ad	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 10:45:15.378
b665692a-4f43-4c0e-8be0-4ab798637905	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 10:45:15.895
2c758545-757e-4cb6-99df-81782b05fe89	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 10:47:11.276
91a19e2b-cd0e-431a-b100-87b43543096d	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	compliance report exported as PDF	{"reportType": "compliance"}	2026-06-03 10:47:16.77
40581e3f-8e39-4b8a-b5fb-3539e4465c4e	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 10:47:47.338
b091a7c8-31ff-4230-ac3d-1e700a211301	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 10:47:47.373
ad5d3a20-9437-4409-bc1e-f19cac8e349f	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inspections report exported as PDF	{"reportType": "inspections"}	2026-06-03 10:47:47.445
c6191f4f-0a3f-4b29-a4f1-06b1978f28ca	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	compliance report exported as PDF	{"reportType": "compliance"}	2026-06-03 10:47:47.51
261aec0a-c601-4046-ae3f-aaaadf21f209	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	maintenance report exported as PDF	{"reportType": "maintenance"}	2026-06-03 10:47:47.582
5aafdfbf-b6b6-4ab7-9f5d-1ba1eff5b0eb	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 10:49:30.296
5e53e261-1cc8-40bc-a9a2-7a0e3ead2e0f	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 10:49:31.92
1675f1c1-66d9-4646-b1fc-4fb2dbcc13f9	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	PDF_EXPORTED	Report	\N	inspections report exported as PDF	{"reportType": "inspections"}	2026-06-03 10:49:40.49
6a919aaf-8236-4b27-a860-894d3ed00c25	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 10:54:36.968
1125b989-d498-485c-8930-1e1f80882ece	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 10:54:37.013
c4a4b92d-4b74-4a8c-9c7b-80953280f4be	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 10:54:37.071
7f4de947-cfec-482c-9748-6f8614520dde	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 10:55:09.256
4b0804ea-ff17-4ea7-b831-c72c819b2f91	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 10:55:09.334
90e915ae-ac24-46d8-8b85-31bdfd087dec	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 10:57:39.254
f602b603-b93a-4d55-8854-a9d1e72d5619	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 10:57:39.341
252e8854-ff6a-49ec-9dbe-f0b52cf30d28	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 10:57:39.367
b84026e3-18bb-464e-b232-975af4741f54	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 11:05:50.525
a9a3b779-dfda-4236-bac1-5b19887793a3	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 11:06:18.821
5f21476b-e007-4779-9621-f3d8628a221d	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 11:06:25.84
30dd25c1-ba2d-4d72-a44e-36acc7f66eb7	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 11:06:27.121
a3d6003f-cc46-4dec-8f3c-a271234d7746	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 11:06:39.499
bc665977-dce4-4066-8f6b-d827c4ee07cb	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 11:07:57.31
c804dd2a-1f56-4dbb-80d6-b4c747afba0c	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 11:07:57.376
082a8cec-b95f-4faf-adbe-608953a6a3af	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"reportType": "inventory"}	2026-06-03 11:07:57.398
c3744f8d-cbf0-46c2-89a1-21c85b8ad73e	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	PDF_EXPORTED	Report	\N	compliance report exported as PDF	{"format": "pdf", "reportType": "compliance"}	2026-06-03 11:09:11.454
bbb45024-2703-44a2-a7f0-548117e65e06	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGIN	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged in: mukundwaa35@gmail.com	\N	2026-06-03 11:09:19.039
bd07ce96-98f8-414d-bdaa-05b193374c47	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"format": "pdf", "reportType": "inventory"}	2026-06-03 11:09:19.115
8101577f-342b-460d-ab7a-6e479b763378	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	inventory report exported as PDF	{"format": "pdf", "reportType": "inventory"}	2026-06-03 11:09:46.205
2de59cf7-d02a-4407-91ef-ec9de26d6098	3afce3f4-3881-400d-b488-974911b5ca84	CSV_EXPORTED	Report	\N	compliance report exported as CSV	{"format": "csv", "reportType": "compliance"}	2026-06-03 11:10:18.62
11da42bb-fbed-49ba-b9fb-d91f0dcffef4	3afce3f4-3881-400d-b488-974911b5ca84	PDF_EXPORTED	Report	\N	compliance report exported as PDF	{"format": "pdf", "reportType": "compliance"}	2026-06-03 11:10:19.69
8f09c57e-b5f9-4e68-a9fe-dcebb931a97d	3afce3f4-3881-400d-b488-974911b5ca84	USER_LOGOUT	User	3afce3f4-3881-400d-b488-974911b5ca84	User logged out: mukundwaa35@gmail.com	\N	2026-06-03 11:11:11.565
\.


--
-- Data for Name: cart_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cart_items (id, user_id, extinguisher_id, quantity, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: email_otps; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.email_otps (id, email, code, purpose, expires_at, created_at) FROM stdin;
\.


--
-- Data for Name: fire_extinguishers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.fire_extinguishers (id, serial_number, location, type, size, installation_date, expiry_date, status, description, building, floor, created_at, updated_at, is_for_sale, low_stock_threshold, product_name, stock_quantity, unit_price) FROM stdin;
9d013679-e902-4990-a9e8-1ceaf12712a1	FE-001-2024	Building A - Lobby	DRY_CHEMICAL	LB_5	2024-01-15 00:00:00	2026-01-15 00:00:00	ACTIVE	\N	Building A	Ground Floor	2026-06-03 07:29:49.984	2026-06-03 07:29:49.984	f	5	\N	0	0
48f9410d-44af-43b8-87f9-a4d9aa2e7e4c	FE-002-2024	Building B - Server Room	CO2	LB_9	2024-03-01 00:00:00	2026-03-01 00:00:00	ACTIVE	\N	Building B	2nd Floor	2026-06-03 07:29:49.984	2026-06-03 07:29:49.984	f	5	\N	0	0
79e575b6-3d92-4445-97fb-035e857b5e13	EX 12	Nyabuihu	FOAM	LB_1_5	2026-06-03 00:00:00	2026-06-15 00:00:00	ACTIVE		RCA	2	2026-06-03 09:22:40.742	2026-06-03 09:22:40.742	f	5	\N	0	0
b5dcbe1e-5231-41e9-830f-ac3ad5673a4e	ex121	KaBAJA	FOAM	LB_1_5	2026-06-12 00:00:00	2026-06-19 00:00:00	MAINTENANCE		Mon Kigasli	11	2026-06-03 09:48:06.682	2026-06-03 09:48:06.682	f	5	\N	0	0
ab8424ae-9630-49cf-8477-441cbd991458	FE-004-2022	Building A - Parking	WATER	LB_1_5	2022-01-01 00:00:00	2024-01-01 00:00:00	MAINTENANCE	\N	Building A	Basement	2026-06-03 07:29:49.984	2026-06-03 09:49:39.585	f	5	\N	0	0
09601e92-98a6-4976-8281-88058b03ca76	SHOP-CO2-9LB	Warehouse	CO2	LB_9	2026-06-03 09:43:03.832	2028-06-02 09:43:03.832	ACTIVE	\N	\N	\N	2026-06-03 09:43:03.834	2026-06-03 10:24:25.273	t	5	CO2 Extinguisher 9lb	17	129.99
141b75c8-3637-4d8e-a3f8-9dc3a0d28c76	SHOP-DC-5LB	Warehouse	DRY_CHEMICAL	LB_5	2026-06-03 09:43:03.784	2028-06-02 09:43:03.784	ACTIVE	\N	\N	\N	2026-06-03 09:43:03.831	2026-06-03 10:24:25.274	t	5	Dry Chemical 5lb	37	79.99
75b326bd-d54d-479d-89d0-014184e3588e	SHOP-FOAM-12	Warehouse	FOAM	LB_12	2026-06-03 09:43:03.853	2028-06-02 09:43:03.853	ACTIVE	\N	\N	\N	2026-06-03 09:43:03.854	2026-06-03 10:24:25.276	t	5	Foam Extinguisher 12lb	12	149.99
\.


--
-- Data for Name: inspections; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.inspections (id, extinguisher_id, inspector_id, scheduled_date, scheduled_time, completed_date, status, notes, result, created_at, updated_at, requested_by_id) FROM stdin;
0b58c970-0a58-49ec-89b9-d8eebacb3f83	48f9410d-44af-43b8-87f9-a4d9aa2e7e4c	3f5ca562-811b-474b-b16d-8ff2363fddae	2025-06-15 00:00:00	14:00	2025-06-15 00:00:00	COMPLETED	All parameters within normal range	PASS	2026-06-03 07:29:50.036	2026-06-03 07:29:50.036	\N
6af1c1b4-f1fc-4941-a245-8a4ead14c7ed	9d013679-e902-4990-a9e8-1ceaf12712a1	3f5ca562-811b-474b-b16d-8ff2363fddae	2025-07-01 00:00:00	09:00	2026-06-03 09:13:45.74	COMPLETED	Congrats	PASS	2026-06-03 07:29:50.023	2026-06-03 09:13:45.742	\N
dc9c2949-2af6-48ff-96c7-200e9cb31019	b5dcbe1e-5231-41e9-830f-ac3ad5673a4e	3f5ca562-811b-474b-b16d-8ff2363fddae	2026-06-03 00:00:00	12:50	\N	PENDING	UMUKIRIYA arayikeneye ASAP	\N	2026-06-03 09:48:48.688	2026-06-03 09:48:48.688	\N
c44ee423-0446-4255-b1bb-46040e2379c0	79e575b6-3d92-4445-97fb-035e857b5e13	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	2026-06-03 00:00:00	13:47	\N	PENDING	\\ssfdfgvsa	\N	2026-06-03 10:43:07.454	2026-06-03 10:43:07.454	\N
\.


--
-- Data for Name: maintenance_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.maintenance_logs (id, extinguisher_id, performed_by_id, action_taken, maintenance_date, issues_identified, notes, recommendations, created_at, updated_at) FROM stdin;
5dca3b3f-f87d-4a34-a747-5d67b5c163f6	ab8424ae-9630-49cf-8477-441cbd991458	3afce3f4-3881-400d-b488-974911b5ca84	DONE	2026-06-03 00:00:00	The QR code was killed deleted	Everything was done thoroghly	None	2026-06-03 09:49:39.571	2026-06-03 09:49:39.571
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notifications (id, user_id, title, message, is_read, type, created_at, link, metadata) FROM stdin;
79588eaf-2c1e-41bd-ba68-859bb7d964b9	3f5ca562-811b-474b-b16d-8ff2363fddae	New Inspection Scheduled	Inspection scheduled for ex121 at KaBAJA on 2026-06-03 at 12:50	f	INSPECTION	2026-06-03 09:48:48.737	\N	\N
12a82a23-4117-4a30-ab39-8b5c9dff6733	3afce3f4-3881-400d-b488-974911b5ca84	New User Registration	Stella Kamikazi (whenever67e@gmail.com) has verified their email.	f	USER	2026-06-03 10:23:45.09	\N	\N
6482df29-3a9f-4274-a7c9-28530241a5f1	82525eaa-8b1b-4cf8-87ed-18da79f233a8	Order Submitted	Order #ORD-MPXX5NFD-PP83 is pending approval.	f	ORDER	2026-06-03 10:24:03.315	/orders	{"status": "PENDING", "orderId": "4a0e5710-f6ae-4b69-867d-b811e1e4c008"}
51df979c-9db6-4e58-9738-1145564c7f09	3afce3f4-3881-400d-b488-974911b5ca84	New Order Received	Stella Kamikazi placed order #ORD-MPXX5NFD-PP83	f	ORDER	2026-06-03 10:24:03.319	\N	\N
c4d7000d-ea77-4de1-99e7-4f1c84e98c4a	82525eaa-8b1b-4cf8-87ed-18da79f233a8	Order Approved	Order #ORD-MPXX5NFD-PP83 — APPROVED. 	f	ORDER	2026-06-03 10:24:25.283	/orders	{"status": "APPROVED", "orderId": "4a0e5710-f6ae-4b69-867d-b811e1e4c008"}
e3e9e3cf-1f5e-477a-b519-b844cff6ad9d	82525eaa-8b1b-4cf8-87ed-18da79f233a8	Order Delivered	Order #ORD-MPXX5NFD-PP83 — DELIVERED. 	f	ORDER	2026-06-03 10:24:30.725	/orders	{"status": "DELIVERED", "orderId": "4a0e5710-f6ae-4b69-867d-b811e1e4c008"}
b674b16e-b552-4c8d-9102-cd39ba948df6	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	New Inspection Scheduled	Inspection scheduled for EX 12 at Nyabuihu on 2026-06-03 at 13:47	t	INSPECTION	2026-06-03 10:43:07.497	\N	\N
7721b810-9098-4f34-a231-25ad372eb3cc	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	Welcome to TZW LTD	Your account has been created. Check your email for login credentials.	t	ACCOUNT	2026-06-03 09:53:30.337	\N	\N
69ab1b29-c80c-4a72-8340-8a1e5b76b184	f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	Password Reset	Your password has been reset by an administrator. Check your email for your new login credentials.	t	ACCOUNT	2026-06-03 10:07:24.147	/login	\N
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_items (id, order_id, extinguisher_id, quantity, unit_price) FROM stdin;
0517ba9f-b1b8-4242-b8d1-ba80454db5a8	4a0e5710-f6ae-4b69-867d-b811e1e4c008	09601e92-98a6-4976-8281-88058b03ca76	8	129.99
935e4099-a360-4e8d-8fe7-c2bf11de21a7	4a0e5710-f6ae-4b69-867d-b811e1e4c008	141b75c8-3637-4d8e-a3f8-9dc3a0d28c76	3	79.99
2bc20aaf-456f-4117-9177-8779245ba970	4a0e5710-f6ae-4b69-867d-b811e1e4c008	75b326bd-d54d-479d-89d0-014184e3588e	3	149.99
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.orders (id, order_number, customer_id, status, total_amount, remarks, admin_remarks, created_at, updated_at) FROM stdin;
4a0e5710-f6ae-4b69-867d-b811e1e4c008	ORD-MPXX5NFD-PP83	82525eaa-8b1b-4cf8-87ed-18da79f233a8	DELIVERED	1729.86			2026-06-03 10:24:03.291	2026-06-03 10:24:30.721
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, first_name, last_name, email, password, role, phone, avatar, is_active, created_at, updated_at, theme_preference, email_verified) FROM stdin;
423ef014-2bd2-4f48-8316-e74f57e5092f	Jane	User	user@tzwltd.com	$2a$12$nGHbSjcCaZ5wKxwZ9gwkcOXo7AQtpexWJqUgoQ8cz./.R0HXIr8S2	USER	\N	\N	t	2026-06-03 07:29:49.98	2026-06-03 07:29:49.98	LIGHT	f
9577c0ad-e120-4d28-98eb-28f4f9a03197	Mukundwae	Aurore	auroremukundwa354@gmail.com	$2a$12$Qg6HKozrO.cwzUFTo/5ShOayaEAi4iOGPTDe/3SRCLTYt1J6SNedq	USER	+2509888121	\N	t	2026-06-03 08:47:12.118	2026-06-03 08:54:09.162	LIGHT	f
3f5ca562-811b-474b-b16d-8ff2363fddae	John	Inspector	inspector@tzwltd.com	$2a$12$9xFgxRn1Hf3XWFSs2mqT6.009s0j45RD.EGfWnxuIrZz/A539rTEm	INSPECTOR	\N	\N	t	2026-06-03 07:29:49.758	2026-06-03 07:29:49.758	LIGHT	t
3afce3f4-3881-400d-b488-974911b5ca84	Mukundwa	Aurore	mukundwaa35@gmail.com	$2a$12$lXTX0NwAexSxyJe91DgMH.df73c0GYnu5wBHha495YiuojywLHprK	ADMIN	\N	\N	t	2026-06-03 09:14:00.158	2026-06-03 09:49:57.91	LIGHT	t
f4ac6c0b-f306-4fb7-a56b-5237e8ed8b79	Ishara	Gold	isharagold3@gmail.com	$2a$12$DaftGSi0wPUVP2UOAYgF7.FI6KWoojD4qypMOc0qCkQs8Yymzi7Pe	INSPECTOR	0788254212	\N	t	2026-06-03 09:53:27.372	2026-06-03 10:08:27.142	LIGHT	t
82525eaa-8b1b-4cf8-87ed-18da79f233a8	Stella	Kamikazi	whenever67e@gmail.com	$2a$12$sL0kuUgQY46ONgxSSJ.iQOmm8.ScT9EJZkIOISvNFT3KDnpNHfTya	USER	\N	\N	t	2026-06-03 10:22:52.432	2026-06-03 10:23:45.082	LIGHT	t
\.


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: activity_logs activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_pkey PRIMARY KEY (id);


--
-- Name: cart_items cart_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_pkey PRIMARY KEY (id);


--
-- Name: email_otps email_otps_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.email_otps
    ADD CONSTRAINT email_otps_pkey PRIMARY KEY (id);


--
-- Name: fire_extinguishers fire_extinguishers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fire_extinguishers
    ADD CONSTRAINT fire_extinguishers_pkey PRIMARY KEY (id);


--
-- Name: inspections inspections_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspections
    ADD CONSTRAINT inspections_pkey PRIMARY KEY (id);


--
-- Name: maintenance_logs maintenance_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.maintenance_logs
    ADD CONSTRAINT maintenance_logs_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: cart_items_user_id_extinguisher_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX cart_items_user_id_extinguisher_id_key ON public.cart_items USING btree (user_id, extinguisher_id);


--
-- Name: email_otps_email_purpose_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX email_otps_email_purpose_idx ON public.email_otps USING btree (email, purpose);


--
-- Name: fire_extinguishers_serial_number_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX fire_extinguishers_serial_number_key ON public.fire_extinguishers USING btree (serial_number);


--
-- Name: orders_order_number_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX orders_order_number_key ON public.orders USING btree (order_number);


--
-- Name: users_email_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);


--
-- Name: activity_logs activity_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: cart_items cart_items_extinguisher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_extinguisher_id_fkey FOREIGN KEY (extinguisher_id) REFERENCES public.fire_extinguishers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: cart_items cart_items_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: inspections inspections_extinguisher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspections
    ADD CONSTRAINT inspections_extinguisher_id_fkey FOREIGN KEY (extinguisher_id) REFERENCES public.fire_extinguishers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: inspections inspections_inspector_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspections
    ADD CONSTRAINT inspections_inspector_id_fkey FOREIGN KEY (inspector_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: inspections inspections_requested_by_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspections
    ADD CONSTRAINT inspections_requested_by_id_fkey FOREIGN KEY (requested_by_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: maintenance_logs maintenance_logs_extinguisher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.maintenance_logs
    ADD CONSTRAINT maintenance_logs_extinguisher_id_fkey FOREIGN KEY (extinguisher_id) REFERENCES public.fire_extinguishers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: maintenance_logs maintenance_logs_performed_by_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.maintenance_logs
    ADD CONSTRAINT maintenance_logs_performed_by_id_fkey FOREIGN KEY (performed_by_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: order_items order_items_extinguisher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_extinguisher_id_fkey FOREIGN KEY (extinguisher_id) REFERENCES public.fire_extinguishers(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: orders orders_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

