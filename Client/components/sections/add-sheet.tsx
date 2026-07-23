'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Boxes, HandCoins, Loader2, Package, Receipt, ShoppingBag, Wallet, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export type AddType =
  | 'sale'
  | 'expense'
  | 'investment'
  | 'lot'
  | 'product'
  | 'withdrawal'
  | 'loan'
  | null;

export type AddSheetPayload = {
  seller?: string;
  quantity?: string;
  amount?: string;
  notes?: string;
  expenseName?: string;
  paidBy?: string;
  category?: string;
  partner?: string;
  lotName?: string;
  investment?: string;
  purchasedStock?: string;
  sellingPrice?: string;
  productName?: string;
  productDescription?: string;
  lender?: string;
  borrower?: string;
};

type Props = {
  type: AddType;
  pending?: boolean;
  mode?: 'create' | 'edit';
  initialValues?: AddSheetPayload | null;
  partnerOptions?: string[];
  onClose: () => void;
  onSubmit: (type: Exclude<AddType, null>, values: AddSheetPayload) => Promise<void>;
};

const defaultPartnerOptions = ['Abhay Chauhan', 'Payal Tiwari', 'Utkarsh Bhardwaj'];
const expenseCategories = ['Raw Material', 'Packaging', 'Logistics', 'Marketing', 'Utilities'];

const initialForm: AddSheetPayload = {
  seller: defaultPartnerOptions[0],
  quantity: '',
  amount: '',
  notes: '',
  expenseName: '',
  paidBy: defaultPartnerOptions[0],
  category: expenseCategories[0],
  partner: defaultPartnerOptions[0],
  lotName: '',
  investment: '40000',
  purchasedStock: '56',
  sellingPrice: '',
  productName: '',
  productDescription: '',
  lender: defaultPartnerOptions[0],
  borrower: defaultPartnerOptions[1],
};

const config = {
  sale: {
    title: 'Add Sale',
    icon: ShoppingBag,
    tint: 'text-warning',
    bg: 'bg-warning/12',
  },
  expense: {
    title: 'Add Expense',
    icon: Receipt,
    tint: 'text-destructive',
    bg: 'bg-destructive/10',
  },
  investment: {
    title: 'Add Investment',
    icon: Wallet,
    tint: 'text-info',
    bg: 'bg-info/10',
  },
  lot: {
    title: 'Create New Lot',
    icon: Package,
    tint: 'text-primary',
    bg: 'bg-primary/12',
  },
  product: {
    title: 'Add Product',
    icon: Boxes,
    tint: 'text-primary',
    bg: 'bg-primary/12',
  },
  withdrawal: {
    title: 'Partner Withdrawal',
    icon: Wallet,
    tint: 'text-success',
    bg: 'bg-success/10',
  },
  loan: {
    title: 'Internal Loan',
    icon: HandCoins,
    tint: 'text-warning',
    bg: 'bg-warning/10',
  },
} as const;

export function AddSheet({
  type,
  pending = false,
  mode = 'create',
  initialValues,
  partnerOptions = defaultPartnerOptions,
  onClose,
  onSubmit,
}: Props) {
  const [values, setValues] = useState<AddSheetPayload>(initialForm);

  useEffect(() => {
    if (type) {
      const defaultPartner = partnerOptions[0] ?? defaultPartnerOptions[0];
      setValues(
        initialValues ?? {
          ...initialForm,
          seller: defaultPartner,
          paidBy: defaultPartner,
          partner: defaultPartner,
          lender: defaultPartner,
          borrower: partnerOptions[1] ?? defaultPartner,
        }
      );
    }
  }, [type, initialValues, partnerOptions]);

  const handleSubmit = async () => {
    if (!type || pending) return;
    await onSubmit(type, values);
  };

  return (
    <AnimatePresence>
      {type && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={pending ? undefined : onClose}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-md rounded-t-[2rem] border-t border-border/70 bg-background/95 p-5 pb-8 shadow-premium backdrop-blur-xl"
          >
            <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-border" />
            <SheetContent
              type={type}
              values={values}
              pending={pending}
              mode={mode}
              partnerOptions={partnerOptions}
              onChange={setValues}
              onClose={onClose}
              onSubmit={handleSubmit}
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function SheetContent({
  type,
  values,
  pending,
  mode,
  partnerOptions,
  onChange,
  onClose,
  onSubmit,
}: {
  type: Exclude<AddType, null>;
  values: AddSheetPayload;
  pending: boolean;
  mode: 'create' | 'edit';
  partnerOptions: string[];
  onChange: (values: AddSheetPayload) => void;
  onClose: () => void;
  onSubmit: () => Promise<void>;
}) {
  const c = config[type];
  const Icon = c.icon;

  const setField = (key: keyof AddSheetPayload, value: string) => {
    onChange({ ...values, [key]: value });
  };

  const disabled =
    pending ||
    (type === 'sale' && (!values.quantity || !values.amount)) ||
    (type === 'expense' && (!values.expenseName || !values.amount)) ||
    (type === 'investment' && !values.amount) ||
    (type === 'withdrawal' && (!values.partner || !values.amount)) ||
    (type === 'loan' && (!values.lender || !values.borrower || !values.amount)) ||
    (type === 'product' && !values.productName) ||
    (type === 'lot' &&
      (!values.lotName || !values.investment || !values.purchasedStock || !values.sellingPrice));

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-2xl ${c.bg} ${c.tint}`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-foreground">{c.title}</h3>
            <p className="text-xs font-medium text-muted-foreground">
              {type === 'lot'
                ? 'Previous running lot will be closed automatically.'
                : type === 'product'
                  ? 'Create an independent product workspace.'
                  : type === 'withdrawal' || type === 'loan'
                    ? 'Updates partner accounting after the backend confirms it.'
                : mode === 'edit'
                  ? 'Changes will update the live dashboard immediately.'
                  : 'Saved instantly and synced to the live dashboard.'}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          disabled={pending}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary/90 text-muted-foreground transition hover:text-foreground disabled:opacity-50"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-4">
        {(type === 'sale' || type === 'investment' || type === 'withdrawal') && (
          <Field label={type === 'sale' ? 'Seller' : 'Partner'}>
            <Select
              value={type === 'sale' ? values.seller : values.partner}
              onValueChange={(value) => setField(type === 'sale' ? 'seller' : 'partner', value)}
              disabled={pending}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select partner" />
              </SelectTrigger>
              <SelectContent>
                {partnerOptions.map((partner) => (
                  <SelectItem key={partner} value={partner}>
                    {partner}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}

        {type === 'loan' && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Lender">
              <Select
                value={values.lender}
                onValueChange={(value) => setField('lender', value)}
                disabled={pending}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Lender" />
                </SelectTrigger>
                <SelectContent>
                  {partnerOptions.map((partner) => (
                    <SelectItem key={partner} value={partner}>
                      {partner}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Borrower">
              <Select
                value={values.borrower}
                onValueChange={(value) => setField('borrower', value)}
                disabled={pending}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Borrower" />
                </SelectTrigger>
                <SelectContent>
                  {partnerOptions.map((partner) => (
                    <SelectItem key={partner} value={partner}>
                      {partner}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
        )}

        {type === 'expense' && (
          <Field label="Expense Name">
            <Input
              value={values.expenseName}
              onChange={(event) => setField('expenseName', event.target.value)}
              placeholder="e.g. Cocoa beans import"
              disabled={pending}
            />
          </Field>
        )}

        {type === 'expense' && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Paid By">
              <Select
                value={values.paidBy}
                onValueChange={(value) => setField('paidBy', value)}
                disabled={pending}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select partner" />
                </SelectTrigger>
                <SelectContent>
                  {partnerOptions.map((partner) => (
                    <SelectItem key={partner} value={partner}>
                      {partner}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Category">
              <Select
                value={values.category}
                onValueChange={(value) => setField('category', value)}
                disabled={pending}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {expenseCategories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
        )}

        {type === 'lot' && (
          <>
            <Field label="Lot Name">
              <Input
                value={values.lotName}
                onChange={(event) => setField('lotName', event.target.value)}
                placeholder="e.g. Lot 02 - July Batch"
                disabled={pending}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Investment (₹)">
                <Input
                  type="number"
                  value={values.investment}
                  onChange={(event) => setField('investment', event.target.value)}
                  disabled={pending}
                />
              </Field>
              <Field label="Purchased Stock (KG)">
                <Input
                  type="number"
                  value={values.purchasedStock}
                  onChange={(event) => setField('purchasedStock', event.target.value)}
                  disabled={pending}
                />
              </Field>
            </div>
            <Field label="Selling Price">
              <Input
                type="number"
                value={values.sellingPrice}
                onChange={(event) => setField('sellingPrice', event.target.value)}
                placeholder="Rate per KG"
                disabled={pending}
              />
            </Field>
          </>
        )}

        {type === 'product' && (
          <>
            <Field label="Product Name">
              <Input
                value={values.productName}
                onChange={(event) => setField('productName', event.target.value)}
                placeholder="e.g. Chocolate"
                disabled={pending}
              />
            </Field>
            <Field label="Description">
              <Textarea
                value={values.productDescription}
                onChange={(event) => setField('productDescription', event.target.value)}
                placeholder="Optional product notes"
                disabled={pending}
              />
            </Field>
          </>
        )}

        {(type === 'sale' ||
          type === 'expense' ||
          type === 'investment' ||
          type === 'withdrawal' ||
          type === 'loan') && (
          <div className="grid grid-cols-2 gap-3">
            {type === 'sale' && (
              <Field label="Quantity (kg)">
                <Input
                  type="number"
                  value={values.quantity}
                  onChange={(event) => setField('quantity', event.target.value)}
                  placeholder="12"
                  disabled={pending}
                />
              </Field>
            )}
            <Field label="Amount (₹)" className={type === 'sale' ? 'col-span-1' : 'col-span-2'}>
              <Input
                type="number"
                value={values.amount}
                onChange={(event) => setField('amount', event.target.value)}
                placeholder="19,200"
                disabled={pending}
              />
            </Field>
          </div>
        )}

        {(type === 'sale' || type === 'expense' || type === 'withdrawal' || type === 'loan') && (
          <Field label="Notes">
            <Textarea
              value={values.notes}
              onChange={(event) => setField('notes', event.target.value)}
              placeholder={
                type === 'sale'
                  ? 'Order details, customer name...'
                  : type === 'withdrawal'
                    ? 'Withdrawal reason or transfer note...'
                    : type === 'loan'
                      ? 'Loan terms or repayment note...'
                      : 'Optional description for the team'
              }
              rows={3}
              disabled={pending}
            />
          </Field>
        )}

        <div className="flex gap-3 pt-3">
          <Button
            variant="secondary"
            onClick={onClose}
            className="flex-1 rounded-xl"
            disabled={pending}
          >
            Cancel
          </Button>
          <Button
            onClick={onSubmit}
            className="flex-1 rounded-xl gradient-choco text-primary-foreground shadow-glow"
            disabled={disabled}
          >
            {pending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {mode === 'edit' ? 'Updating...' : 'Saving...'}
              </>
            ) : type === 'lot' ? (
              mode === 'edit' ? 'Update Lot' : 'Create Lot'
            ) : mode === 'edit' ? (
              'Update'
            ) : (
              'Save'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <Label className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground/80">
        {label}
      </Label>
      {children}
    </div>
  );
}
