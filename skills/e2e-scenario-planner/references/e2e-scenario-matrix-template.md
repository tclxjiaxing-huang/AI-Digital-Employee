# E2E Scenario Matrix

| Scenario ID | Scenario | Platforms | Type | Preconditions | Expected Result | Blocking |
| --- | --- | --- | --- | --- | --- | --- |
| h5_place_order_success | Place order successfully | H5 | happy_path | Logged in sandbox buyer | Order confirmation is visible | Yes |
| h5_session_expired_redirects_to_login | Session expired redirect | H5 | failure_path | Expired session token | Redirect to login, no order created | Yes |
| electron_export_receipt | Export receipt to local file | Electron | platform_specific | Paid order exists | File exported successfully | Yes |

## Out Of Scope

| Platform | Reason |
| --- | --- |
| Web | Not in current release scope |
| iOS | Native app not part of this rollout |
