"use client"

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';
import { memberApi } from '../../utils/member';
import { paymentApi } from '../../utils/payment';
import type { MemberListResponseDto } from '../../types/member';
import type { PaymentResponseDto, CreatePaymentRequestDto, UpdatePaymentRequestDto } from '../../types/payment';
import { PaymentMethodToNumber, PaymentForToNumber, NumberToPaymentFor, NumberToPaymentStatus } from '../../types/payment';

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    gymId: string;
    payment?: PaymentResponseDto | null;
    onSuccess?: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, gymId, payment = null, onSuccess }) => {
    const [members, setMembers] = useState<MemberListResponseDto[]>([]);
    const [memberId, setMemberId] = useState<string>('');
    const [amount, setAmount] = useState<string>('');
    const [paymentDate, setPaymentDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
    const [paymentMethod, setPaymentMethod] = useState<number | ''>('');
    const [paymentFor, setPaymentFor] = useState<number>(PaymentForToNumber.MonthlyMembership);
    const [status, setStatus] = useState<number>(0);
    const [notes, setNotes] = useState<string>('');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        (async () => {
            try {
                const list = await memberApi.getAll(gymId);
                setMembers(list);
            } catch (err) {
                console.log(err);
            }
        })();
    }, [isOpen, gymId]);

    useEffect(() => {
        if (!isOpen) return;
        if (payment) {
            setMemberId(payment.memberId);
            setAmount(String(payment.amount));
            setPaymentDate(payment.paymentDate?.split('T')[0] ?? new Date().toISOString().slice(0, 10));
            setPaymentMethod(payment.paymentMethod ?? '');
            setPaymentFor(payment.paymentFor ?? PaymentForToNumber.MonthlyMembership);
            setStatus(payment.status ?? 0);
            setNotes(payment.notes || '');
        } else {
            setMemberId('');
            setAmount('');
            setPaymentDate(new Date().toISOString().slice(0, 10));
            setPaymentMethod('');
            setPaymentFor(PaymentForToNumber.MonthlyMembership);
            setStatus(0);
            setNotes('');
        }
        setErrors({});
        setIsSubmitting(false);
    }, [isOpen, payment]);

    const validate = (): boolean => {
        const e: Record<string, string> = {};
        if (!memberId) e.member = 'Member is required';
        if (!amount || Number(amount) <= 0) e.amount = 'Amount must be greater than 0';
        if (!paymentDate) e.paymentDate = 'Payment date is required';
        if (paymentFor == null) e.paymentFor = 'Payment type is required';
        if (status == null) e.status = 'Status is required';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!validate()) return;
        setIsSubmitting(true);
        try {
            if (payment) {
                const payload: UpdatePaymentRequestDto = {
                    amount: Number(amount),
                    paymentDate: paymentDate,
                    paymentMethod: paymentMethod === '' ? null : (paymentMethod as number),
                    paymentFor: paymentFor,
                    status: status,
                    notes: notes || null,
                };
                await paymentApi.update(payment.paymentId, payment.memberId, payload);
            } else {
                const payload: CreatePaymentRequestDto = {
                    memberId,
                    amount: Number(amount),
                    paymentDate,
                    paymentMethod: paymentMethod === '' ? undefined : (paymentMethod as number),
                    paymentFor,
                    status,
                    notes: notes || undefined,
                };
                await paymentApi.create(payload);
            }
            setIsSubmitting(false);
            onSuccess?.();
            onClose();
        } catch (err) {
            setIsSubmitting(false);
            setErrors({ submit: 'Failed to save payment' });
        }
    };

    if (!isOpen) return null;

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" />

                    <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="bg-zinc-900 border-4 border-white w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                            <div className="bg-black border-b-4 border-white p-6 flex items-center justify-between sticky top-0 z-10">
                                <h2 className="text-2xl font-black text-white">{payment ? 'UPDATE' : 'CREATE'} <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">PAYMENT</span></h2>
                                <motion.button whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.95 }} onClick={onClose} className="text-zinc-400 hover:text-white text-2xl" aria-label="Close">
                                    <FaTimes />
                                </motion.button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                {errors.submit && <div className="bg-red-500/20 border-2 border-red-500 p-4 text-red-500 font-bold">{errors.submit}</div>}

                                <div>
                                    <label className="block text-white font-bold mb-2">MEMBER</label>
                                    <select value={memberId} onChange={(e) => setMemberId(e.target.value)} className={`w-full bg-zinc-800 border-2 ${errors.member ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 rounded-md`}>
                                        <option value="">Select member...</option>
                                        {members.map(m => <option key={m.userId} value={m.userId}>{m.fullName} — {m.email}</option>)}
                                    </select>
                                    {errors.member && <p className="text-red-500 text-sm mt-1 font-bold">{errors.member}</p>}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-white font-bold mb-2">AMOUNT</label>
                                        <input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={`w-full bg-zinc-800 border-2 ${errors.amount ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 rounded-md`} />
                                        {errors.amount && <p className="text-red-500 text-sm mt-1 font-bold">{errors.amount}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-white font-bold mb-2">PAYMENT DATE</label>
                                        <input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} className={`w-full bg-zinc-800 border-2 ${errors.paymentDate ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 rounded-md`} />
                                        {errors.paymentDate && <p className="text-red-500 text-sm mt-1 font-bold">{errors.paymentDate}</p>}
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-white font-bold mb-2">METHOD</label>
                                        <select value={paymentMethod as any} onChange={(e) => setPaymentMethod(e.target.value === '' ? '' : Number(e.target.value))} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 rounded-md">
                                            <option value="">Not specified</option>
                                            {Object.entries(PaymentMethodToNumber).map(([k, v]) => (
                                                <option key={k} value={v}>{k}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-white font-bold mb-2">FOR</label>
                                        <select value={paymentFor} onChange={(e) => setPaymentFor(Number(e.target.value))} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 rounded-md">
                                            {Object.entries(NumberToPaymentFor).map(([k, v]) => (
                                                <option key={k} value={k}>{v}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-white font-bold mb-2">STATUS</label>
                                        <select value={status} onChange={(e) => setStatus(Number(e.target.value))} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 rounded-md">
                                            {Object.entries(NumberToPaymentStatus).map(([k, v]) => (
                                                <option key={k} value={k}>{v}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-white font-bold mb-2">NOTES</label>
                                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 rounded-md" />
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1 bg-orange-500 text-black px-6 py-3 font-black text-lg hover:bg-orange-600 transition-colors disabled:opacity-50" disabled={isSubmitting}>
                                        {payment ? 'UPDATE PAYMENT' : 'CREATE PAYMENT'}
                                    </motion.button>

                                    <motion.button type="button" onClick={onClose} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="px-6 py-3 border-2 border-zinc-700 text-white font-black text-lg hover:bg-zinc-800 transition-colors">CANCEL</motion.button>
                                </div>
                            </form>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>,
        document.body
    );
};

export default PaymentModal;
