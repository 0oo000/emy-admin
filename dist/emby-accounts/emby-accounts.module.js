"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbyAccountsModule = void 0;
const common_1 = require("@nestjs/common");
const emby_accounts_controller_1 = require("./emby-accounts.controller");
const emby_accounts_service_1 = require("./emby-accounts.service");
const emby_clusters_knex_module_1 = require("../emby-clusters/emby-clusters-knex.module");
let EmbyAccountsModule = class EmbyAccountsModule {
};
exports.EmbyAccountsModule = EmbyAccountsModule;
exports.EmbyAccountsModule = EmbyAccountsModule = __decorate([
    (0, common_1.Module)({
        imports: [(0, common_1.forwardRef)(() => emby_clusters_knex_module_1.EmbyClustersKnexModule)],
        controllers: [emby_accounts_controller_1.EmbyAccountsController],
        providers: [emby_accounts_service_1.EmbyAccountsService],
        exports: [emby_accounts_service_1.EmbyAccountsService],
    })
], EmbyAccountsModule);
//# sourceMappingURL=emby-accounts.module.js.map