import type { Account, Transaction, AssetSymbol, Holding, DailySnapshot } from '@/db/schema';

// Mock 账户数据
export const mockAccounts: Account[] = [
    { id: 1, name: '工商银行储蓄卡', type: 'CASH', balance: '50000.0000', createdAt: new Date('2024-01-01') },
    { id: 2, name: '招商证券', type: 'STOCK', balance: '100000.0000', createdAt: new Date('2024-01-01') },
    { id: 3, name: '支付宝余额', type: 'ALIPAY', balance: '8000.0000', createdAt: new Date('2024-01-01') },
    { id: 4, name: '微信零钱', type: 'WECHAT', balance: '2000.0000', createdAt: new Date('2024-01-01') },
    { id: 5, name: '花呗', type: 'LIABILITY', balance: '-3000.0000', createdAt: new Date('2024-01-01') },
];

// Mock 资产标的数据
export const mockAssetSymbols: AssetSymbol[] = [
    { code: '600519', name: '贵州茅台', type: 'STOCK', currentPrice: '1800.0000', lastUpdatedAt: new Date(), suggestion: null, sector: null, statusTag: null },
    { code: '000001', name: '平安银行', type: 'STOCK', currentPrice: '12.5000', lastUpdatedAt: new Date(), suggestion: null, sector: null, statusTag: null },
    { code: '510300', name: '沪深300ETF', type: 'FUND', currentPrice: '4.2000', lastUpdatedAt: new Date(), suggestion: null, sector: null, statusTag: null },
    { code: '511010', name: '国债ETF', type: 'BOND', currentPrice: '120.0000', lastUpdatedAt: new Date(), suggestion: null, sector: null, statusTag: null },
];

// Mock 交易记录
export const mockTransactions: Transaction[] = [
    {
        id: 1,
        transTime: new Date('2024-01-15 10:00:00'),
        type: 'INCOME',
        sourceAccountId: null,
        targetAccountId: 1,
        amount: '15000.0000',
        assetCode: null,
        shares: null,
        price: null,
        fee: '0',
        remark: '1月工资',
    },
    {
        id: 2,
        transTime: new Date('2024-01-16 14:30:00'),
        type: 'EXPENSE',
        sourceAccountId: 3,
        targetAccountId: null,
        amount: '200.0000',
        assetCode: null,
        shares: null,
        price: null,
        fee: '0',
        remark: '午餐',
    },
    {
        id: 3,
        transTime: new Date('2024-01-17 09:30:00'),
        type: 'TRANSFER',
        sourceAccountId: 1,
        targetAccountId: 2,
        amount: '20000.0000',
        assetCode: null,
        shares: null,
        price: null,
        fee: '0',
        remark: '转入证券账户',
    },
    {
        id: 4,
        transTime: new Date('2024-01-17 10:00:00'),
        type: 'BUY',
        sourceAccountId: 2,
        targetAccountId: null,
        amount: '18000.0000',
        assetCode: '600519',
        shares: '10.000000',
        price: '1800.0000',
        fee: '5.0000',
        remark: '买入茅台',
    },
];

// Mock 持仓
export const mockHoldings: Holding[] = [
    { id: 1, accountId: 2, groupId: null, assetCode: '600519', totalShares: '10.000000', avgCost: '1800.0000', currentValue: '18000.0000' },
    { id: 2, accountId: 2, groupId: null, assetCode: '510300', totalShares: '5000.000000', avgCost: '4.1000', currentValue: '21000.0000' },
];

// Mock 每日快照
export const mockDailySnapshots: DailySnapshot[] = [
    { id: 1, date: '2024-01-01', totalAsset: '150000.00', netWorth: '147000.00', dayPnl: '0.00', dayReturnRate: '0.0000' },
    { id: 2, date: '2024-01-02', totalAsset: '151200.00', netWorth: '148200.00', dayPnl: '1200.00', dayReturnRate: '0.0080' },
    { id: 3, date: '2024-01-03', totalAsset: '150800.00', netWorth: '147800.00', dayPnl: '-400.00', dayReturnRate: '-0.0027' },
    { id: 4, date: '2024-01-04', totalAsset: '152500.00', netWorth: '149500.00', dayPnl: '1700.00', dayReturnRate: '0.0115' },
    { id: 5, date: '2024-01-05', totalAsset: '153000.00', netWorth: '150000.00', dayPnl: '500.00', dayReturnRate: '0.0033' },
    { id: 6, date: '2024-01-08', totalAsset: '154200.00', netWorth: '151200.00', dayPnl: '1200.00', dayReturnRate: '0.0080' },
    { id: 7, date: '2024-01-09', totalAsset: '155000.00', netWorth: '152000.00', dayPnl: '800.00', dayReturnRate: '0.0053' },
];

// 内存存储（用于模拟数据库操作）
let accountsStore = [...mockAccounts];
let transactionsStore = [...mockTransactions];
let nextAccountId = 6;
let nextTransactionId = 5;

// Mock 数据库操作函数
export const mockDb = {
    accounts: {
        getAll: () => [...accountsStore],
        getById: (id: number) => accountsStore.find(a => a.id === id),
        create: (data: Omit<Account, 'id' | 'createdAt'>) => {
            const newAccount: Account = {
                ...data,
                id: nextAccountId++,
                createdAt: new Date(),
            };
            accountsStore.push(newAccount);
            return newAccount;
        },
        update: (id: number, data: Partial<Account>) => {
            const index = accountsStore.findIndex(a => a.id === id);
            if (index !== -1) {
                accountsStore[index] = { ...accountsStore[index], ...data };
                return accountsStore[index];
            }
            return null;
        },
        delete: (id: number) => {
            const index = accountsStore.findIndex(a => a.id === id);
            if (index !== -1) {
                accountsStore.splice(index, 1);
                return true;
            }
            return false;
        },
    },
    transactions: {
        getAll: () => [...transactionsStore].sort((a, b) =>
            new Date(b.transTime).getTime() - new Date(a.transTime).getTime()
        ),
        create: (data: Omit<Transaction, 'id'>) => {
            const newTransaction: Transaction = {
                ...data,
                id: nextTransactionId++,
            };
            transactionsStore.push(newTransaction);
            return newTransaction;
        },
    },
    assetSymbols: {
        getAll: () => [...mockAssetSymbols],
    },
    holdings: {
        getAll: () => [...mockHoldings],
    },
    dailySnapshots: {
        getAll: () => [...mockDailySnapshots],
    },
};
