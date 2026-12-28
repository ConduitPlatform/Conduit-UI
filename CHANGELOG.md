# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## [0.17.0-alpha.15](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.17.0-alpha.0...v0.17.0-alpha.15) (2026-12-28)


### Features

* **database:** edit hidden and filterable fields of a schema ([#380](https://github.com/ConduitPlatform/Conduit-UI/issues/380)) ([6fc78d7](https://github.com/ConduitPlatform/Conduit-UI/commit/6fc78d74f))
* **authentication:** add session mode settings and realm refresh token policies ([#361](https://github.com/ConduitPlatform/Conduit-UI/issues/361)) ([5479089](https://github.com/ConduitPlatform/Conduit-UI/commit/5479089f559e9b5576bebc1897f0457888d17596))
* **authentication:** configure local verification method ([#377](https://github.com/ConduitPlatform/Conduit-UI/issues/377)) ([61f73f7](https://github.com/ConduitPlatform/Conduit-UI/commit/61f73f78a6ec8a90a4eb82b98e86fccddf7bbb02))
* **authentication:** edit TOTP issuer settings ([#358](https://github.com/ConduitPlatform/Conduit-UI/issues/358)) ([b70b798](https://github.com/ConduitPlatform/Conduit-UI/commit/b70b798b552b08040c2fbb810631cf792f9fe8a0))
* **authentication:** verify and unverify users ([#364](https://github.com/ConduitPlatform/Conduit-UI/issues/364)) ([46fd4c7](https://github.com/ConduitPlatform/Conduit-UI/commit/46fd4c7d1e3a37d16b83ff5703f4ea9b29229d07))
* **auth:** OAuth server and Conduit OAuth connections admin UI ([#376](https://github.com/ConduitPlatform/Conduit-UI/issues/376)) ([f358a53](https://github.com/ConduitPlatform/Conduit-UI/commit/f358a53909145f9f7df2b8330b4de19e67fe8b7b))
* **auth:** require a new password on first admin login ([#372](https://github.com/ConduitPlatform/Conduit-UI/issues/372)) ([51dce9c](https://github.com/ConduitPlatform/Conduit-UI/commit/51dce9c21d1f5d57e3f592adb56612c6d147c788))
* **database:** authorization view cleanup settings ([#371](https://github.com/ConduitPlatform/Conduit-UI/issues/371)) ([fd98cac](https://github.com/ConduitPlatform/Conduit-UI/commit/fd98cacfae89e419fbb0f13521d166cf1e2675e7))
* **router:** show one-time client secret and write-only key ([#359](https://github.com/ConduitPlatform/Conduit-UI/issues/359)) ([e655b04](https://github.com/ConduitPlatform/Conduit-UI/commit/e655b041b4bbea8d89a06694fd81999405f68a1a))
* **router:** socket settings in router settings ([#362](https://github.com/ConduitPlatform/Conduit-UI/issues/362)) ([4d20cb8](https://github.com/ConduitPlatform/Conduit-UI/commit/4d20cb85d1f309428037e810e577a29d03c282e5))
* **settings:** confirm password and 2FA code for sensitive admin actions ([#373](https://github.com/ConduitPlatform/Conduit-UI/issues/373)) ([bf78fca](https://github.com/ConduitPlatform/Conduit-UI/commit/bf78fca55956915fcd7669dd10cf0423ed4249fa))


### Bug Fixes

* **api:** log failed requests without their details ([#380](https://github.com/ConduitPlatform/Conduit-UI/issues/380)) ([6fc78d7](https://github.com/ConduitPlatform/Conduit-UI/commit/6fc78d74f))
* **functions:** save parameters and return values as the server expects them ([#380](https://github.com/ConduitPlatform/Conduit-UI/issues/380)) ([6fc78d7](https://github.com/ConduitPlatform/Conduit-UI/commit/6fc78d74f))
* correct forms, settings and error pages ([#380](https://github.com/ConduitPlatform/Conduit-UI/issues/380)) ([6fc78d7](https://github.com/ConduitPlatform/Conduit-UI/commit/6fc78d74f))
* **authentication:** match the strict TOTP issuer rules ([#360](https://github.com/ConduitPlatform/Conduit-UI/issues/360)) ([732215c](https://github.com/ConduitPlatform/Conduit-UI/commit/732215c4404b686e8064bd258dbc655ec390cdbd))
* **authorization:** page relations on the server ([#370](https://github.com/ConduitPlatform/Conduit-UI/issues/370)) ([61bf275](https://github.com/ConduitPlatform/Conduit-UI/commit/61bf2757509d5673d49fb6bd83a68af6720082da))
* **communications:** use a multiline input for the firebase private key ([#363](https://github.com/ConduitPlatform/Conduit-UI/issues/363)) ([a28a782](https://github.com/ConduitPlatform/Conduit-UI/commit/a28a782a659373f2c74ccf8ecf8b49a5f3247722))
* forward client IP headers to Conduit Core ([#378](https://github.com/ConduitPlatform/Conduit-UI/issues/378)) ([8192d9d](https://github.com/ConduitPlatform/Conduit-UI/commit/8192d9de56a3c1e08b87ef0990d8a595f36efe69))

## [0.17.0-alpha.0](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.16.0...v0.17.0-alpha.0) (2026-10-24)


### ⚠ BREAKING CHANGES

* replace admin panel with the rewritten Conduit UI (#349)

### Features

* replace admin panel with the rewritten Conduit UI ([#349](https://github.com/ConduitPlatform/Conduit-UI/issues/349)) ([d79fa9f](https://github.com/ConduitPlatform/Conduit-UI/commit/d79fa9f5b2bdb4de90c068cd497a6ecfdb8e524f)), closes [#247](https://github.com/ConduitPlatform/Conduit-UI/issues/247) [#248](https://github.com/ConduitPlatform/Conduit-UI/issues/248) [#249](https://github.com/ConduitPlatform/Conduit-UI/issues/249) [#250](https://github.com/ConduitPlatform/Conduit-UI/issues/250) [#251](https://github.com/ConduitPlatform/Conduit-UI/issues/251) [#252](https://github.com/ConduitPlatform/Conduit-UI/issues/252) [#253](https://github.com/ConduitPlatform/Conduit-UI/issues/253) [#254](https://github.com/ConduitPlatform/Conduit-UI/issues/254) [#256](https://github.com/ConduitPlatform/Conduit-UI/issues/256) [#255](https://github.com/ConduitPlatform/Conduit-UI/issues/255) [#257](https://github.com/ConduitPlatform/Conduit-UI/issues/257) [#258](https://github.com/ConduitPlatform/Conduit-UI/issues/258) [#261](https://github.com/ConduitPlatform/Conduit-UI/issues/261)

## [0.16.0](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.16.0-alpha.0...v0.16.0) (2026-10-24)


### Features

* authorization UI ([#239](https://github.com/ConduitPlatform/Conduit-UI/issues/239)) ([a099e4f](https://github.com/ConduitPlatform/Conduit-UI/commit/a099e4ff760cdaa22d155733b5be47f1cf872a81))
* endpoint input JSON ([#242](https://github.com/ConduitPlatform/Conduit-UI/issues/242)) ([21a29a3](https://github.com/ConduitPlatform/Conduit-UI/commit/21a29a36f7a665087eff969cf52ee965aa3cecf7))
* router graph visualization ([#240](https://github.com/ConduitPlatform/Conduit-UI/issues/240)) ([bbfe254](https://github.com/ConduitPlatform/Conduit-UI/commit/bbfe254294a253b564d27104521fc4e6b19468b3))
* silent in send notifications form ([#241](https://github.com/ConduitPlatform/Conduit-UI/issues/241)) ([0b88ca5](https://github.com/ConduitPlatform/Conduit-UI/commit/0b88ca56b13837493675e35fb3b5c87b6616d7c0))


### Bug Fixes

* error issues in proxy ([7059eaf](https://github.com/ConduitPlatform/Conduit-UI/commit/7059eaf3a937dff8fa30eac586c8a8e15ddb2c79))
* github/gitlab config ([f2a1536](https://github.com/ConduitPlatform/Conduit-UI/commit/f2a1536caf7fa624a2ec51d0aca27ea3c359e884))

## [0.16.0-alpha.0](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.15.12...v0.16.0-alpha.0) (2023-06-02)


### ⚠ BREAKING CHANGES

* **authentication,router,admin:** captcha/cors settings
* Database schemas export / import (#225)

### Features

* allowContainerCreation switch for storage config ([#224](https://github.com/ConduitPlatform/Conduit-UI/issues/224)) ([bdb180f](https://github.com/ConduitPlatform/Conduit-UI/commit/bdb180f79689c68048d7c3971132f78fdc20d682))
* Authentication Teams UI (authentication/teams CRUD) ([#227](https://github.com/ConduitPlatform/Conduit-UI/issues/227)) ([521cf3b](https://github.com/ConduitPlatform/Conduit-UI/commit/521cf3b4be76d23c8732bbb80c78cf0ff70cde30))
* **authentication,router,admin:** captcha/cors settings ([75cd5aa](https://github.com/ConduitPlatform/Conduit-UI/commit/75cd5aa1aa19538afecf4756a3f2def6bcaab5eb)), closes [#233](https://github.com/ConduitPlatform/Conduit-UI/issues/233)
* **authentication:** add Team members ([#230](https://github.com/ConduitPlatform/Conduit-UI/issues/230)) ([7123283](https://github.com/ConduitPlatform/Conduit-UI/commit/7123283208d7274c35281ce60952c28e171baab3))
* available security clients table copy client id to clipboard ([#226](https://github.com/ConduitPlatform/Conduit-UI/issues/226)) ([139def2](https://github.com/ConduitPlatform/Conduit-UI/commit/139def21b1cd097213207a2d9deb3cf5b3bf0f56))
* Database schemas export / import ([#225](https://github.com/ConduitPlatform/Conduit-UI/issues/225)) ([b5558b9](https://github.com/ConduitPlatform/Conduit-UI/commit/b5558b96dd5b5f7fa4cac6e80a1d54e301423fd9))
* default field for database enum type ([#236](https://github.com/ConduitPlatform/Conduit-UI/issues/236)) ([129d534](https://github.com/ConduitPlatform/Conduit-UI/commit/129d53459981fbb460bd71e98495181850c19fad))
* **email:** add secure,ignoreTls settings ([2d722f5](https://github.com/ConduitPlatform/Conduit-UI/commit/2d722f53a6831d86c87ea07ffb31ab71bffcbcc1))
* export and import functionality for database custom endpoints ([#237](https://github.com/ConduitPlatform/Conduit-UI/issues/237)) ([47a0d0c](https://github.com/ConduitPlatform/Conduit-UI/commit/47a0d0c0ee6ab34b49b5b980e1060a32f9b2729e))
* favicon ([#231](https://github.com/ConduitPlatform/Conduit-UI/issues/231)) ([55a53e7](https://github.com/ConduitPlatform/Conduit-UI/commit/55a53e75e3e869af91ff769aa623443127ec338f))
* Notifications send form data field ([5360ce3](https://github.com/ConduitPlatform/Conduit-UI/commit/5360ce30e5f0efb147e8ad27ede2aad1beb88fa6))


### Bug Fixes

* **authentication:** config update access/refreshToken expiry using single state ([#222](https://github.com/ConduitPlatform/Conduit-UI/issues/222)) ([1e79a96](https://github.com/ConduitPlatform/Conduit-UI/commit/1e79a962763b11fa1051df1d0c8674f3c1863fc5))
* chat rooms, database schemas introspection request when press tab ([#211](https://github.com/ConduitPlatform/Conduit-UI/issues/211)) ([36ae9ac](https://github.com/ConduitPlatform/Conduit-UI/commit/36ae9acb3d9c16aecf86d8edb2a7e73f4f6e3f9c))
* Custom query array ([#234](https://github.com/ConduitPlatform/Conduit-UI/issues/234)) ([84471e8](https://github.com/ConduitPlatform/Conduit-UI/commit/84471e8d62601e14759bcd38d43abc273516673e))
* **database:** sort schemas/endpoints by name ([#232](https://github.com/ConduitPlatform/Conduit-UI/issues/232)) ([6a92c1a](https://github.com/ConduitPlatform/Conduit-UI/commit/6a92c1a7c9f8cca9523ab51b81d304ff57a0c678))
* emailSlice ([42a5756](https://github.com/ConduitPlatform/Conduit-UI/commit/42a5756b5509737344d9e67a644f1c6cf4407d3d))
* **EndpointInput:** fixes disabled condition for Query/Body/URL params ([#238](https://github.com/ConduitPlatform/Conduit-UI/issues/238)) ([aa95452](https://github.com/ConduitPlatform/Conduit-UI/commit/aa95452efc7bc68a64cca9115d5b49b0bd8bca3d))
* fields type parsing ([dfa190a](https://github.com/ConduitPlatform/Conduit-UI/commit/dfa190ab3df8f83531b7a5c128d1ca6d930e01b2))
* issue with multiple clicks on teams table row ([80b1c4b](https://github.com/ConduitPlatform/Conduit-UI/commit/80b1c4b51a587be50f6e26742541e167c9d5718b))
* removed unused clients tab ([aab50ed](https://github.com/ConduitPlatform/Conduit-UI/commit/aab50eda7509faa30534436c2794e908764d3ebf))
* reset skip-page-search on selected team change ([1a81bfc](https://github.com/ConduitPlatform/Conduit-UI/commit/1a81bfc39c09c5511e9d3c723ef88a3effcf6ace))
* schema documents not updating after owner/archived change ([be5831d](https://github.com/ConduitPlatform/Conduit-UI/commit/be5831d88795a3bf44f437febab3cff3e8bc5614))
* schema editor json crash ([7a10b83](https://github.com/ConduitPlatform/Conduit-UI/commit/7a10b836ecd249753d139375d69e046079aa6ff0))
* storage table actions ([af961c5](https://github.com/ConduitPlatform/Conduit-UI/commit/af961c5a413793a28b06124d745f70d7742848b8))
* team fragment key issue ([5a1dd89](https://github.com/ConduitPlatform/Conduit-UI/commit/5a1dd89d49879ec33e3692d941b8fbdc613149bc))

### [0.15.12](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.15.11...v0.15.12) (2023-02-14)


### Features

* **push-notifications:** basic provider support ([#219](https://github.com/ConduitPlatform/Conduit-UI/issues/219)) ([cbb7163](https://github.com/ConduitPlatform/Conduit-UI/commit/cbb71632fee6130c886fa64ec08e2e6c4239b4f1))


### Bug Fixes

* **database:** schema editor _id, createdAt, updatedAt field constraints ([#220](https://github.com/ConduitPlatform/Conduit-UI/issues/220)) ([77730fe](https://github.com/ConduitPlatform/Conduit-UI/commit/77730fed6e26b3c255dee6af5717dbaf1c57b023))
* **settings:** admin allowed to try to delete self ([#221](https://github.com/ConduitPlatform/Conduit-UI/issues/221)) ([2667f80](https://github.com/ConduitPlatform/Conduit-UI/commit/2667f8042a6e7bc594fe3eb847bd07b1f018c488))

### [0.15.11](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.15.10...v0.15.11) (2023-02-02)


### Bug Fixes

* **database:** unable to set postgres indexes, invalid hash index value ([#217](https://github.com/ConduitPlatform/Conduit-UI/issues/217)) ([86a21ab](https://github.com/ConduitPlatform/Conduit-UI/commit/86a21abb861b41e5b9723d5700c28ec57ab71938))

### [0.15.10](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.15.9...v0.15.10) (2023-01-31)


### Features

* **storage:** make S3 storage generic with endpoint specification ([#216](https://github.com/ConduitPlatform/Conduit-UI/issues/216)) ([da5b2bf](https://github.com/ConduitPlatform/Conduit-UI/commit/da5b2bfdaddf02d1b1ed8765c6b8064d001965f6))

### [0.15.9](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.15.8...v0.15.9) (2023-01-20)


### Bug Fixes

* **authentication:** missing client sessions config (hotfix) ([b5875ea](https://github.com/ConduitPlatform/Conduit-UI/commit/b5875ea16da44136d634f5562bf1cddee18a0fc8))

### [0.15.8](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.15.7...v0.15.8) (2023-01-20)


### Features

* **metrics:** label injection on prometheus metrics to add namespace when it exists ([#215](https://github.com/ConduitPlatform/Conduit-UI/issues/215)) ([52ad5bb](https://github.com/ConduitPlatform/Conduit-UI/commit/52ad5bb2df6df74ea10f516d665995999047c5a2))


### Bug Fixes

* **metrics:** label injection ([a2c7e04](https://github.com/ConduitPlatform/Conduit-UI/commit/a2c7e046e3f5633a0393c895911d4ec38bf6ec66))

### [0.15.7](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.15.6...v0.15.7) (2023-01-13)


### Features

* captcha in authentication config ([#210](https://github.com/ConduitPlatform/Conduit-UI/issues/210)) ([29de7e0](https://github.com/ConduitPlatform/Conduit-UI/commit/29de7e0b253870f30222fbf4f58f3237d169253f))
* **SchemaEditor:** defaut values such as _id, creaated, update now are prefilled ([#208](https://github.com/ConduitPlatform/Conduit-UI/issues/208)) ([584dd24](https://github.com/ConduitPlatform/Conduit-UI/commit/584dd2403510ffe3e121bbd688e7c335863aa7b2))


### Bug Fixes

* **database:** broken relation doc links in document selection ([#206](https://github.com/ConduitPlatform/Conduit-UI/issues/206)) ([29269a8](https://github.com/ConduitPlatform/Conduit-UI/commit/29269a8a2c123bf6c34d3f9433be70adb2a4fe0d))
* **database:** custom endpoint lt,le,gt,ge field comparison operators not selectable for date fields ([#213](https://github.com/ConduitPlatform/Conduit-UI/issues/213)) ([0fe77b2](https://github.com/ConduitPlatform/Conduit-UI/commit/0fe77b2288a21fe88cae9941cd7a665f88a758b4))
* Storage fix navigation ([#214](https://github.com/ConduitPlatform/Conduit-UI/issues/214)) ([3afa127](https://github.com/ConduitPlatform/Conduit-UI/commit/3afa127118c1ccf2a7e3f05274554a2db539e4d4))

### [0.15.6](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.15.5...v0.15.6) (2022-12-16)


### Features

* **push-notifications:** oneSignal support ([#199](https://github.com/ConduitPlatform/Conduit-UI/issues/199)) ([ba235ef](https://github.com/ConduitPlatform/Conduit-UI/commit/ba235efa8f5ab5dc24b38a61c76c402dae1205c6))
* use Inter font ([#205](https://github.com/ConduitPlatform/Conduit-UI/issues/205)) ([59397c3](https://github.com/ConduitPlatform/Conduit-UI/commit/59397c3c8af316cb1dbaed2b61cfb33e4ce082a9))


### Bug Fixes

* global fixes ([#200](https://github.com/ConduitPlatform/Conduit-UI/issues/200)) ([b21250c](https://github.com/ConduitPlatform/Conduit-UI/commit/b21250ca00d63d7075b7961b2fb3a61c861f3bb1))
* **metrics:** health status displaying critical on missing data, prometheus job ([#204](https://github.com/ConduitPlatform/Conduit-UI/issues/204)) ([606b266](https://github.com/ConduitPlatform/Conduit-UI/commit/606b266f5e9b1acd49de1649f17b2eb8c820272f)), closes [#466](https://github.com/ConduitPlatform/Conduit-UI/issues/466)

### [0.15.5](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.15.4...v0.15.5) (2022-11-25)


### Bug Fixes

* **database:** custom-endpoints location enum ([4e23fcc](https://github.com/ConduitPlatform/Conduit-UI/commit/4e23fccb2e1c6788b2fd632c2892ca50345d14a9))
* **SchemaOverview:** now showing compiled fields instead of fields ([#198](https://github.com/ConduitPlatform/Conduit-UI/issues/198)) ([9d1ca84](https://github.com/ConduitPlatform/Conduit-UI/commit/9d1ca84207273cdde774edfb4ba07eae00317054))

### [0.15.4](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.15.3...v0.15.4) (2022-11-19)


### Bug Fixes

* **custom-endpoints:** Minor Custom Endpoints fixes ([#197](https://github.com/ConduitPlatform/Conduit-UI/issues/197)) ([cc97d8f](https://github.com/ConduitPlatform/Conduit-UI/commit/cc97d8f492183289024edac96e765c9b84cd423d))

### [0.15.3](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.15.2...v0.15.3) (2022-11-18)


### Features

* **SchemaIndexes:** added indexes editing for schemas ([#195](https://github.com/ConduitPlatform/Conduit-UI/issues/195)) ([40301d5](https://github.com/ConduitPlatform/Conduit-UI/commit/40301d5421e5cd7721707c2a5dab483cd82a23a9))


### Bug Fixes

* **App:** General qol fixes ([#196](https://github.com/ConduitPlatform/Conduit-UI/issues/196)) ([ea1db9b](https://github.com/ConduitPlatform/Conduit-UI/commit/ea1db9bbfba699aa1cc2a677a162ed3e6994ff2b))

### [0.15.2](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.15.1...v0.15.2) (2022-11-17)


### Bug Fixes

* assignments check that allows to set ObjectId type to Relation ([#192](https://github.com/ConduitPlatform/Conduit-UI/issues/192)) ([12ee6a0](https://github.com/ConduitPlatform/Conduit-UI/commit/12ee6a08483b3c73f74c9fdd1b930f9853036d87))
* change admin password old-new issue ([#188](https://github.com/ConduitPlatform/Conduit-UI/issues/188)) ([6f511f0](https://github.com/ConduitPlatform/Conduit-UI/commit/6f511f0bc3a4cc75f5573af84e1f0acacd8bd787))
* **Custom endpoints:** qol fixes ([#194](https://github.com/ConduitPlatform/Conduit-UI/issues/194)) ([0270aac](https://github.com/ConduitPlatform/Conduit-UI/commit/0270aacc1fb8cac31d17cc4795cf6ae33e3d624b))
* **custom-endpoints:** stability fixes ([#191](https://github.com/ConduitPlatform/Conduit-UI/issues/191)) ([2a8f33c](https://github.com/ConduitPlatform/Conduit-UI/commit/2a8f33c626942ad11e3724cb18638f3ef65c373f))
* **Schemas:** Schema editing improvements ([#190](https://github.com/ConduitPlatform/Conduit-UI/issues/190)) ([28b69e9](https://github.com/ConduitPlatform/Conduit-UI/commit/28b69e952c8f7deb3c5671a8318bdeee45a84848))

### [0.15.1](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.15.0...v0.15.1) (2022-10-25)


### Features

* **Providers:** addition of Twitter, LinkedIn, Apple, Reddit, BitBucket ([#187](https://github.com/ConduitPlatform/Conduit-UI/issues/187)) ([71f53b6](https://github.com/ConduitPlatform/Conduit-UI/commit/71f53b6817265607a32f5aad15ae1e28375e992a))

## [0.15.0](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.15.0-rc.1...v0.15.0) (2022-10-21)


### Features

* storage search ([#184](https://github.com/ConduitPlatform/Conduit-UI/issues/184)) ([e9b1b9d](https://github.com/ConduitPlatform/Conduit-UI/commit/e9b1b9d0cfe4b40172f8f37ca07c223afb52006f))


### Bug Fixes

* **Enums:** restructured enum field editing ([#177](https://github.com/ConduitPlatform/Conduit-UI/issues/177)) ([b13923d](https://github.com/ConduitPlatform/Conduit-UI/commit/b13923d8d90ce28cbafaa95a80a7b52a8e20499c))
* issues ([#186](https://github.com/ConduitPlatform/Conduit-UI/issues/186)) ([23cc668](https://github.com/ConduitPlatform/Conduit-UI/commit/23cc668e4c581e5c53977afad906cbb1714a4575))
* Logout issue ([#185](https://github.com/ConduitPlatform/Conduit-UI/issues/185)) ([d53d4a7](https://github.com/ConduitPlatform/Conduit-UI/commit/d53d4a7bbd56b5e0707a5db2b7c686e3ba9ddb9b))
* logs list debounce double requests ([#179](https://github.com/ConduitPlatform/Conduit-UI/issues/179)) ([7f485d4](https://github.com/ConduitPlatform/Conduit-UI/commit/7f485d48d796c2657398a773511af911ffcd60c6))
* logs list scroll to bottom ([#178](https://github.com/ConduitPlatform/Conduit-UI/issues/178)) ([daa07a4](https://github.com/ConduitPlatform/Conduit-UI/commit/daa07a4c523179319f06604ae37312b11a39843f))
* Metrics cards sizes and spacing ([#180](https://github.com/ConduitPlatform/Conduit-UI/issues/180)) ([68fe400](https://github.com/ConduitPlatform/Conduit-UI/commit/68fe400c4b802759d0680290e7d0238bbf6753ae))
* storage fixes ([#181](https://github.com/ConduitPlatform/Conduit-UI/issues/181)) ([ce74e7f](https://github.com/ConduitPlatform/Conduit-UI/commit/ce74e7f199b92c85f5dfb7135cb89b8b69dd50eb))
* Styling changes ([#176](https://github.com/ConduitPlatform/Conduit-UI/issues/176)) ([f94e93f](https://github.com/ConduitPlatform/Conduit-UI/commit/f94e93f8e8fe03e185f16bc70c3c3c25dbf0bac6))
* UI fixes ([#175](https://github.com/ConduitPlatform/Conduit-UI/issues/175)) ([53db312](https://github.com/ConduitPlatform/Conduit-UI/commit/53db312cccbb80b50de96ef568b02398104729cc))

## [0.15.0-rc.1](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.15.0-rc.0...v0.15.0-rc.1) (2022-10-11)


### Bug Fixes

* **App:** minor bug fixes, code improvements ([#173](https://github.com/ConduitPlatform/Conduit-UI/issues/173)) ([c3bf0cd](https://github.com/ConduitPlatform/Conduit-UI/commit/c3bf0cde1df8db0e92685dc1d5e723e59a3026ec))
* logs list expanded messages hide issue ([#171](https://github.com/ConduitPlatform/Conduit-UI/issues/171)) ([7eee0e0](https://github.com/ConduitPlatform/Conduit-UI/commit/7eee0e0b8194360f83eeb73e129f110d867abbb4))
* **Storage, Metrics:** required fields, capitalization ([#174](https://github.com/ConduitPlatform/Conduit-UI/issues/174)) ([5e7e8f4](https://github.com/ConduitPlatform/Conduit-UI/commit/5e7e8f443fec83dc5062af47131608f4bd16077a))

## [0.15.0-rc.0](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.14.1...v0.15.0-rc.0) (2022-10-07)


### ⚠ BREAKING CHANGES

* **Authentication:** config refactor (#156)
* **Tokens:** changed JWT to Bearer token as support was dropped (#123)

### Features

* admin and client routes metrics ([#146](https://github.com/ConduitPlatform/Conduit-UI/issues/146)) ([c0f3b53](https://github.com/ConduitPlatform/Conduit-UI/commit/c0f3b536378bf784dc461c202e013053ddd0388f))
* **admin:** Two factor authentication  ([#143](https://github.com/ConduitPlatform/Conduit-UI/issues/143)) ([3c3c9af](https://github.com/ConduitPlatform/Conduit-UI/commit/3c3c9afc822abb37ba8150c0c5102964f20d7b86))
* **Authentication:** magic link sign in method added ([#159](https://github.com/ConduitPlatform/Conduit-UI/issues/159)) ([fe79398](https://github.com/ConduitPlatform/Conduit-UI/commit/fe7939885cd142555d2c333ff46b8253c0d75dd4))
* Database rework  ([2192a04](https://github.com/ConduitPlatform/Conduit-UI/commit/2192a043082e5e12e0c57190af9b56e1e86b2f6f))
* **Documentation:** documentation tooltips / buttons ([#145](https://github.com/ConduitPlatform/Conduit-UI/issues/145)) ([99f376a](https://github.com/ConduitPlatform/Conduit-UI/commit/99f376a610660127fef1d5784a5e574526f24153))
* Extract metrics to redux ([#141](https://github.com/ConduitPlatform/Conduit-UI/issues/141)) ([2db71dc](https://github.com/ConduitPlatform/Conduit-UI/commit/2db71dc785900f703d7ffd7c42b8865219b93a3b))
* handle offline module navigation, redirect to home ([#157](https://github.com/ConduitPlatform/Conduit-UI/issues/157)) ([e2639d2](https://github.com/ConduitPlatform/Conduit-UI/commit/e2639d2409e3c5ec669a1413542420458036484d))
* lists loading footer ([#135](https://github.com/ConduitPlatform/Conduit-UI/issues/135)) ([38f2551](https://github.com/ConduitPlatform/Conduit-UI/commit/38f25514e4ee3466e13b1d80ad7a9d939ea001dd))
* logs ([75e8634](https://github.com/ConduitPlatform/Conduit-UI/commit/75e8634378872edb29b09ecdbf98f0242a2d741b))
* logs expandable ([#148](https://github.com/ConduitPlatform/Conduit-UI/issues/148)) ([f6ff84a](https://github.com/ConduitPlatform/Conduit-UI/commit/f6ff84a333127cf630966218ab4e9ce60776dbeb))
* logs list live reload button and functionality ([#137](https://github.com/ConduitPlatform/Conduit-UI/issues/137)) ([798664f](https://github.com/ConduitPlatform/Conduit-UI/commit/798664fc3c566ee2eec56bb6273bfa707c7dc55f))
* Logs metrics availability ([#165](https://github.com/ConduitPlatform/Conduit-UI/issues/165)) ([fb296c7](https://github.com/ConduitPlatform/Conduit-UI/commit/fb296c73204c68f0c148ec2c84304833036a8cb1))
* logs open drawer with title press  ([ed95b43](https://github.com/ConduitPlatform/Conduit-UI/commit/ed95b431115c61ce1f48ada844198cb5085cd2a3))
* **Lotties:** added lotties to metric widgets ([#153](https://github.com/ConduitPlatform/Conduit-UI/issues/153)) ([c744562](https://github.com/ConduitPlatform/Conduit-UI/commit/c7445620ec2b9a0ee138679cdadfdd3a130f0057))
* **Lotties:** changed widget icon for endpoint, module health and schemas ([#155](https://github.com/ConduitPlatform/Conduit-UI/issues/155)) ([8f206d5](https://github.com/ConduitPlatform/Conduit-UI/commit/8f206d5e5ab86a29e355ab7aebf697a3cddf5ca0))
* Metrics dashboards ([#126](https://github.com/ConduitPlatform/Conduit-UI/issues/126)) ([d368b0a](https://github.com/ConduitPlatform/Conduit-UI/commit/d368b0a014f0918c16b20cf264e31c49166c124e))
* Metrics styling updates ([#147](https://github.com/ConduitPlatform/Conduit-UI/issues/147)) ([816f2dd](https://github.com/ConduitPlatform/Conduit-UI/commit/816f2dd33e096c97b1f6fcff174402f01e2a2a74))
* modules refresh button ([#139](https://github.com/ConduitPlatform/Conduit-UI/issues/139)) ([f93fc40](https://github.com/ConduitPlatform/Conduit-UI/commit/f93fc405a698810210b265488153d2350c230a36))
* react hook form register ([7fe1e6b](https://github.com/ConduitPlatform/Conduit-UI/commit/7fe1e6bc86121a691fc72382890dcf85dfe5b4dc))
* swipeable logs drawer ([3cf2361](https://github.com/ConduitPlatform/Conduit-UI/commit/3cf2361741b8d8565fc15f16dea163c118d0f11b))
* Theming options ([#129](https://github.com/ConduitPlatform/Conduit-UI/issues/129)) ([1769741](https://github.com/ConduitPlatform/Conduit-UI/commit/17697411399c502717973cba1a0a3fe83acaa8f0))
* UI consistency ([#170](https://github.com/ConduitPlatform/Conduit-UI/issues/170)) ([6756378](https://github.com/ConduitPlatform/Conduit-UI/commit/675637856b3ab7ba64d7b81fa7f96e18bfc353d8))
* Virtuoso list ([#132](https://github.com/ConduitPlatform/Conduit-UI/issues/132)) ([0fc8400](https://github.com/ConduitPlatform/Conduit-UI/commit/0fc8400bac8a9e81d1aa4bf0f0b4313cee937c87))


### Bug Fixes

* 404 errors on disabled modules ([4a36c59](https://github.com/ConduitPlatform/Conduit-UI/commit/4a36c59938a0c043186c9d2223952c9f23e0dadd))
* **Authentication:** config refactor ([#156](https://github.com/ConduitPlatform/Conduit-UI/issues/156)) ([080c9c6](https://github.com/ConduitPlatform/Conduit-UI/commit/080c9c633924e58bc6d81176885c6143c4593e63))
* chat request populate field, chat message user ([#136](https://github.com/ConduitPlatform/Conduit-UI/issues/136)) ([864559c](https://github.com/ConduitPlatform/Conduit-UI/commit/864559c4e708f4f86a1004e1a8e45302c7b6fbd8))
* chat styles ([#134](https://github.com/ConduitPlatform/Conduit-UI/issues/134)) ([eef3f7d](https://github.com/ConduitPlatform/Conduit-UI/commit/eef3f7dea7543caff0379ab93a03e7fec1784c92))
* close logs component by clicking title ([#164](https://github.com/ConduitPlatform/Conduit-UI/issues/164)) ([5f385d1](https://github.com/ConduitPlatform/Conduit-UI/commit/5f385d1e56ce80dff68fdecb21666cbda5b8a11d))
* delete schema counter ([#168](https://github.com/ConduitPlatform/Conduit-UI/issues/168)) ([0d7deaf](https://github.com/ConduitPlatform/Conduit-UI/commit/0d7deaf02f81508c42c4055dbc816d08228d680a))
* delete schema request params ([#167](https://github.com/ConduitPlatform/Conduit-UI/issues/167)) ([96fe576](https://github.com/ConduitPlatform/Conduit-UI/commit/96fe576b2c3d8594aed3d284e36fdb0c1813f867))
* disabled module duplicate snackbar ([#140](https://github.com/ConduitPlatform/Conduit-UI/issues/140)) ([04a9e78](https://github.com/ConduitPlatform/Conduit-UI/commit/04a9e7823c75d3ad79d055b4cc18e34d72086b75))
* empty list message, widget height ([#144](https://github.com/ConduitPlatform/Conduit-UI/issues/144)) ([ea13c9e](https://github.com/ConduitPlatform/Conduit-UI/commit/ea13c9e5b30c47e7c3b5d086180ce9ba72db9a27))
* General Fixes ([#163](https://github.com/ConduitPlatform/Conduit-UI/issues/163)) ([8138434](https://github.com/ConduitPlatform/Conduit-UI/commit/8138434163065cc71f426dba359f8b8d171e9ecf))
* **Latency:** Home latency fix ([#149](https://github.com/ConduitPlatform/Conduit-UI/issues/149)) ([aa44639](https://github.com/ConduitPlatform/Conduit-UI/commit/aa446392d6171629d4ca1e0e86bee7a3c5063d4b))
* log colors ([74eeb8c](https://github.com/ConduitPlatform/Conduit-UI/commit/74eeb8c8d0615624db8719a6445d8399484153c5))
* logs component drag issue ([#158](https://github.com/ConduitPlatform/Conduit-UI/issues/158)) ([2e03af6](https://github.com/ConduitPlatform/Conduit-UI/commit/2e03af6f6c3e62614db852aebb8f3b14f29f2bee))
* logs component responsiveness ([#142](https://github.com/ConduitPlatform/Conduit-UI/issues/142)) ([8b52d52](https://github.com/ConduitPlatform/Conduit-UI/commit/8b52d52a5ed80e600eac3fbff402dbfe0a2acc50))
* logs drawer ([39268dd](https://github.com/ConduitPlatform/Conduit-UI/commit/39268dd7d0e4781b1c26094db82db08499171333))
* logs drawer max height ([#122](https://github.com/ConduitPlatform/Conduit-UI/issues/122)) ([067f419](https://github.com/ConduitPlatform/Conduit-UI/commit/067f4192554806d8231792b308baaeba7046bc15))
* **Metrics:** metric improvements ([#172](https://github.com/ConduitPlatform/Conduit-UI/issues/172)) ([0bd1720](https://github.com/ConduitPlatform/Conduit-UI/commit/0bd17204496be508ef15b4cb1c665d90f6c522d1))
* parameters of requests ([#125](https://github.com/ConduitPlatform/Conduit-UI/issues/125)) ([19de1f1](https://github.com/ConduitPlatform/Conduit-UI/commit/19de1f188b31da5112959d407e02e23e13e13a6b))
* phone number regular expression ([#133](https://github.com/ConduitPlatform/Conduit-UI/issues/133)) ([3530d8a](https://github.com/ConduitPlatform/Conduit-UI/commit/3530d8a8901d9f92c53bf4d6cdaf568b6b04924b))
* prometheus url ([#127](https://github.com/ConduitPlatform/Conduit-UI/issues/127)) ([02a2fce](https://github.com/ConduitPlatform/Conduit-UI/commit/02a2fce0ab131cd0814a518efd2fe0ad65188371))
* remove instance from logs ([#124](https://github.com/ConduitPlatform/Conduit-UI/issues/124)) ([781b4e6](https://github.com/ConduitPlatform/Conduit-UI/commit/781b4e6769e0d24d6bf5f0d312c86c1ce041f8d3))
* removed settings page loader ([#161](https://github.com/ConduitPlatform/Conduit-UI/issues/161)) ([12c0008](https://github.com/ConduitPlatform/Conduit-UI/commit/12c0008c5e81dead34fcac0e123736d73c834d66))
* **settings:** fixed a bug where settings page was not accessible ([#160](https://github.com/ConduitPlatform/Conduit-UI/issues/160)) ([9ae3b4a](https://github.com/ConduitPlatform/Conduit-UI/commit/9ae3b4a6d9b0bb012e3a2f3cdfacf2feb7ee2575))
* **SignIn:** added gitlab to providers ([#169](https://github.com/ConduitPlatform/Conduit-UI/issues/169)) ([309024b](https://github.com/ConduitPlatform/Conduit-UI/commit/309024be578c24f856f685b9e34e947c3813b9d3))
* storage viewpager issue ([#154](https://github.com/ConduitPlatform/Conduit-UI/issues/154)) ([1766608](https://github.com/ConduitPlatform/Conduit-UI/commit/17666086a14849ce7bf7a9d861dc8f66a59ff364))
* swagger & graphql modal urls  ([2b8cc58](https://github.com/ConduitPlatform/Conduit-UI/commit/2b8cc5858159c7f690286f5bc8cef91d217a918a))
* **Tokens:** changed JWT to Bearer token as support was dropped ([#123](https://github.com/ConduitPlatform/Conduit-UI/issues/123)) ([2da043a](https://github.com/ConduitPlatform/Conduit-UI/commit/2da043a705cbb30cb53cf2fd85b95e0c504938fa))

### [0.14.1](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.14.0...v0.14.1) (2022-07-24)


### Features

* added turborepo build & dev pipelines ([#112](https://github.com/ConduitPlatform/Conduit-UI/issues/112)) ([85ba94c](https://github.com/ConduitPlatform/Conduit-UI/commit/85ba94ca52fb5d1e613eeaa73cd81e934e3667b0))


### Bug Fixes

* **Conduit-UI:** consistent config pages ([#111](https://github.com/ConduitPlatform/Conduit-UI/issues/111)) ([67356f6](https://github.com/ConduitPlatform/Conduit-UI/commit/67356f61fac4edc9c72679814f966c1c7a396d63))
* **settings:** change password using wrong endpoint ([#114](https://github.com/ConduitPlatform/Conduit-UI/issues/114)) ([94d44cc](https://github.com/ConduitPlatform/Conduit-UI/commit/94d44ccd501c6ad30ab8ee62f566633ebeffa62c))

## [0.14.0](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.13.1...v0.14.0) (2022-07-15)


### ⚠ BREAKING CHANGES

* **conduit-ui:** changes for 0.14

### Features

* conduit-ui package json scripts to build the ui library ([#102](https://github.com/ConduitPlatform/Conduit-UI/issues/102)) ([5b04111](https://github.com/ConduitPlatform/Conduit-UI/commit/5b04111b6e335a927279e728c3ee2410f723e81b))
* **global.css:** global css and scrollbar styles ([70d048b](https://github.com/ConduitPlatform/Conduit-UI/commit/70d048b3252e303e1303968503eeb6a3fa4e75ea))


### Bug Fixes

* **cancel button:** cancel button outlined ([6c6b61c](https://github.com/ConduitPlatform/Conduit-UI/commit/6c6b61ca4cb1a4aaea0e60f671a37638868f9f9c))
* **cancel button:** cancel button outlined ([8b2662d](https://github.com/ConduitPlatform/Conduit-UI/commit/8b2662d79b99395fa67ee114894dedef6334130e))
* **Conduit-UI:** admin url, graphql url, config patch ([f61898e](https://github.com/ConduitPlatform/Conduit-UI/commit/f61898e6b2dfd36a6321c8887d60a5f57a3a1876))
* **Conduit-UI:** server-side css ([#109](https://github.com/ConduitPlatform/Conduit-UI/issues/109)) ([9047cdd](https://github.com/ConduitPlatform/Conduit-UI/commit/9047cdd766a0847516ba54cebf5dc433719ecf7b))
* **CustomQueries:** fix overflow, select endpoint, styles ([61bca30](https://github.com/ConduitPlatform/Conduit-UI/commit/61bca306b94d654ddd269f2533f28d9ce0aacaf9))
* **home-introspection:** text, list styles ([5f3bd3f](https://github.com/ConduitPlatform/Conduit-UI/commit/5f3bd3f470a7b99caa9f1126024e0e7b15c2536d))
* **index:** primary/secondary experiments ([851bbe6](https://github.com/ConduitPlatform/Conduit-UI/commit/851bbe63795186b27996a99736469134a60228c0))
* **IntrospectionLayout:** duplicate import ([8c57161](https://github.com/ConduitPlatform/Conduit-UI/commit/8c571614031a3f4528ee049061bb6d835e31fcc1))
* **Multisect:** props for settings select styles ([1da43f1](https://github.com/ConduitPlatform/Conduit-UI/commit/1da43f1ddb1426dd29e7d08b79e35190f8559110))
* **Permissions:** changed namings, improved theme visisibility ([#101](https://github.com/ConduitPlatform/Conduit-UI/issues/101)) ([0a24df7](https://github.com/ConduitPlatform/Conduit-UI/commit/0a24df7ab35c7592929334f0035b6a071b01e0c1))
* **SchemaOverview:** grid responsiveness ([fc9facb](https://github.com/ConduitPlatform/Conduit-UI/commit/fc9facbd82dcb7368ad5e7369797ab7527a9948d))
* **SchemaOverview:** grid responsiveness and logo ([d4b9a48](https://github.com/ConduitPlatform/Conduit-UI/commit/d4b9a48896fef5fc4783ea8a3091d9dceae56b04))
* swapped primary/secondary colors ([79689e9](https://github.com/ConduitPlatform/Conduit-UI/commit/79689e9aa5498d5f0afeb2012301d722523c8cf3))
* **width of tables-tabs:** tables-tabs bigger width, styles ([ed8f073](https://github.com/ConduitPlatform/Conduit-UI/commit/ed8f0734acae88fe3364e43663f0b01ddc8f60ce))


* **conduit-ui:** changes for 0.14 ([9f25c09](https://github.com/ConduitPlatform/Conduit-UI/commit/9f25c096a4b0fdaf28ce24669eafc05725d77738))

### [0.13.1](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.13.0...v0.13.1) (2022-06-23)


### Bug Fixes

* **introspection:** loading ([#98](https://github.com/ConduitPlatform/Conduit-UI/issues/98)) ([dc96e54](https://github.com/ConduitPlatform/Conduit-UI/commit/dc96e547b4a245ca3857e9f4970a10a4f8d25050))
* **SchemaEditor:** confirmation dialog on exit, save is not possible … ([#97](https://github.com/ConduitPlatform/Conduit-UI/issues/97)) ([fefc614](https://github.com/ConduitPlatform/Conduit-UI/commit/fefc614983cf9af4b03324662e5abb99ba583371))

## [0.13.0](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.13.0-rc.1...v0.13.0) (2022-06-17)


### Features

* **Security:** better way to preview your security client notes, cop… ([#89](https://github.com/ConduitPlatform/Conduit-UI/issues/89)) ([c5c6f6f](https://github.com/ConduitPlatform/Conduit-UI/commit/c5c6f6fb9c44b86b4788ab6388184876d094e395))


### Bug Fixes

* **login:** login page ui refactor ([#95](https://github.com/ConduitPlatform/Conduit-UI/issues/95)) ([c2ed614](https://github.com/ConduitPlatform/Conduit-UI/commit/c2ed6147a506e49f107cb4035045d07bff015ca2))

## [0.13.0-rc.1](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.13.0-rc.0...v0.13.0-rc.1) (2022-06-14)


### Features

* **storage:** support aliyun oss config ([#87](https://github.com/ConduitPlatform/Conduit-UI/issues/87)) ([dccb367](https://github.com/ConduitPlatform/Conduit-UI/commit/dccb367ec0293537165d968142468a88a9910d9a))


### Bug Fixes

* **alias:** now an optional property updating client ([#85](https://github.com/ConduitPlatform/Conduit-UI/issues/85)) ([1c611ec](https://github.com/ConduitPlatform/Conduit-UI/commit/1c611ecacf6f847de8859c494b670dfe6a9f8d9f))
* **build:** defaults provider to local on  storage initialization ([#88](https://github.com/ConduitPlatform/Conduit-UI/issues/88)) ([abd42b4](https://github.com/ConduitPlatform/Conduit-UI/commit/abd42b48334255080e8ebc115ef4b4a343355fc8))

## [0.13.0-rc.0](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.12.3...v0.13.0-rc.0) (2022-06-07)


### ⚠ BREAKING CHANGES

* **conduit-ui:** client id/secret validation mechanism control (#70)

### Features

* **conduit-ui:** client id/secret validation mechanism control ([#70](https://github.com/ConduitPlatform/Conduit-UI/issues/70)) ([669495e](https://github.com/ConduitPlatform/Conduit-UI/commit/669495ee35324566a533bd62ef03a22ef1df463e))
* **conduit-ui:** new authentication module config options ([#69](https://github.com/ConduitPlatform/Conduit-UI/issues/69)) ([e56526e](https://github.com/ConduitPlatform/Conduit-UI/commit/e56526e72466920b7f2ff06a1879c6ceb2306479))
* **introspection:** introspection card on homepage ofr imported/foreign schemas ([#79](https://github.com/ConduitPlatform/Conduit-UI/issues/79)) ([a02283b](https://github.com/ConduitPlatform/Conduit-UI/commit/a02283bbea29739f4959c02c4b4575f86686054e))
* **introspection:** introspection UI ([#75](https://github.com/ConduitPlatform/Conduit-UI/issues/75)) ([19e80e6](https://github.com/ConduitPlatform/Conduit-UI/commit/19e80e68d974624caf2b35ae73f3f6b03943178c))
* **Loading:** added a new non intrusive loading animation ([#74](https://github.com/ConduitPlatform/Conduit-UI/issues/74)) ([8caf71e](https://github.com/ConduitPlatform/Conduit-UI/commit/8caf71e6f5ad529458567dc3735089beb3bef9fa))


### Bug Fixes

* **emailValidation:** workaround for working email regexp ([#71](https://github.com/ConduitPlatform/Conduit-UI/issues/71)) ([5272fae](https://github.com/ConduitPlatform/Conduit-UI/commit/5272fae029a23048b7fabd411888aa2bb40d0988))
* **Layout:** the config now comes from nextjs method getConfig on the client-side ([#81](https://github.com/ConduitPlatform/Conduit-UI/issues/81)) ([687c3de](https://github.com/ConduitPlatform/Conduit-UI/commit/687c3def35d80bdf1a10a7ec9f92d3aa24f812ef))
* **Schema-editor:** responsible thunk now has the option to not show error msg when not needed ([#83](https://github.com/ConduitPlatform/Conduit-UI/issues/83)) ([cce00cc](https://github.com/ConduitPlatform/Conduit-UI/commit/cce00cc375325e84ef05fc0ec283fcab8be3eff9))

### [0.12.3](https://github.com/ConduitPlatform/Conduit-UI/compare/v0.12.2...v0.12.3) (2022-04-29)


### Features

* **monorepo:** Conduit UI is now a monorepo ([#62](https://github.com/ConduitPlatform/Conduit-UI/issues/62)) ([a4931e4](https://github.com/ConduitPlatform/Conduit-UI/commit/a4931e450fbed2ab225e6ca2f3764b027364b4d8)), closes [#63](https://github.com/ConduitPlatform/Conduit-UI/issues/63)


### Bug Fixes

* **ui-components:** baseUrl in SwaggerModal ([cc3ea7d](https://github.com/ConduitPlatform/Conduit-UI/commit/cc3ea7df8c4fe665c73b4bd4dbc00607db05487b))
