"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbyAccount = void 0;
const typeorm_1 = require("typeorm");
const users_entity_1 = require("../users/users.entity");
const plans_entity_1 = require("../plans/plans.entity");
const emby_clusters_entity_1 = require("../emby-clusters/emby-clusters.entity");
let EmbyAccount = class EmbyAccount {
};
exports.EmbyAccount = EmbyAccount;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], EmbyAccount.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 100 }),
    __metadata("design:type", String)
], EmbyAccount.prototype, "username", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 100, nullable: true }),
    __metadata("design:type", String)
], EmbyAccount.prototype, "display_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 100, nullable: true }),
    __metadata("design:type", String)
], EmbyAccount.prototype, "emby_user_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], EmbyAccount.prototype, "owner_user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], EmbyAccount.prototype, "plan_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], EmbyAccount.prototype, "cluster_id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ['active', 'expired', 'suspended', 'deleted'],
        default: 'active'
    }),
    __metadata("design:type", String)
], EmbyAccount.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'datetime', nullable: true }),
    __metadata("design:type", Date)
], EmbyAccount.prototype, "expires_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], EmbyAccount.prototype, "notes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], EmbyAccount.prototype, "emby_config", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'datetime', nullable: true }),
    __metadata("design:type", Date)
], EmbyAccount.prototype, "last_login", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], EmbyAccount.prototype, "login_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], EmbyAccount.prototype, "is_enabled", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => users_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'owner_user_id' }),
    __metadata("design:type", users_entity_1.User)
], EmbyAccount.prototype, "owner", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => plans_entity_1.Plan, { onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'plan_id' }),
    __metadata("design:type", plans_entity_1.Plan)
], EmbyAccount.prototype, "plan", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => emby_clusters_entity_1.EmbyCluster, { onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'cluster_id' }),
    __metadata("design:type", emby_clusters_entity_1.EmbyCluster)
], EmbyAccount.prototype, "cluster", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], EmbyAccount.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], EmbyAccount.prototype, "updated_at", void 0);
exports.EmbyAccount = EmbyAccount = __decorate([
    (0, typeorm_1.Entity)('emby_accounts')
], EmbyAccount);
//# sourceMappingURL=emby-accounts.entity.js.map