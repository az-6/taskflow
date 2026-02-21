import { useQuery, useMutation } from '@tanstack/react-query'
import { api } from '@/lib/axios'
import { toast } from 'sonner'

/** Get current subscription status */
export const usePaymentStatus = () =>
    useQuery({
        queryKey: ['payment-status'],
        queryFn: async () => {
            const { data } = await api.get('/payment/status')
            return data.data
        },
    })

/** Create Midtrans Snap payment */
export const useCreatePayment = () =>
    useMutation({
        mutationFn: () => api.post('/payment/create').then((r) => r.data.data),
        onError: (err) => toast.error(err.response?.data?.message || 'Failed to initiate payment'),
    })
