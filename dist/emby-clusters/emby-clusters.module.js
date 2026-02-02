"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbyClustersModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const axios_1 = require("@nestjs/axios");
const emby_clusters_service_1 = require("./emby-clusters.service");
const emby_clusters_controller_1 = require("./emby-clusters.controller");
const emby_clusters_entity_1 = require("./emby-clusters.entity");
let EmbyClustersModule = class EmbyClustersModule {
};
exports.EmbyClustersModule = EmbyClustersModule;
exports.EmbyClustersModule = EmbyClustersModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([emby_clusters_entity_1.EmbyCluster]),
            axios_1.HttpModule.register({
                timeout: 10000,
                maxRedirects: 5,
            }),
        ],
        controllers: [emby_clusters_controller_1.EmbyClustersController],
        providers: [emby_clusters_service_1.EmbyClustersService],
        exports: [emby_clusters_service_1.EmbyClustersService],
    })
], EmbyClustersModule);
//# sourceMappingURL=emby-clusters.module.js.map