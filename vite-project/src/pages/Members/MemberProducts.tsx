import { motion } from 'framer-motion';
import { productApi } from '../../utils/product';
import type { ColumnDefinition } from '../../types/types';
import type { ProductListResponseDto } from '../../types/product';
import GenericTable from '../../components/Main/GenericTable';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { User } from '../../types/user';
import { NumberToProductCategory } from '../../types/product';
import { userApi } from '../../utils/user';

const MemberProducts = () => {
    const queryClient = useQueryClient();
    const { data: user } = useQuery<User>({
        queryKey: ['me'],
        queryFn: userApi.getCurrentUser,
        placeholderData: () =>
            queryClient.getQueryData<User>(['me']),
        staleTime: 5 * 60 * 1000,
    });

    const gymId = user?.gymId;

    const { data: products = [], isLoading } = useQuery<ProductListResponseDto[]>({
        queryKey: ['products'],
        queryFn: () => productApi.getAll(gymId || ""),
    });

    const columns: ColumnDefinition<ProductListResponseDto>[] = [
        {
            key: 'name',
            label: 'Name',
            sortable: true,
            render: (value: string) => (
                <span className="font-bold text-white">{value}</span>
            )
        },
        {
            key: 'category',
            label: 'Category',
            sortable: true,
            render: (value: number) => (
                <span className="px-3 py-1 bg-orange-500/20 text-orange-500 font-bold text-xs border border-orange-500/50">
                    {NumberToProductCategory[value]}
                </span>
            )
        },
        {
            key: 'price',
            label: 'Price',
            sortable: true,
            render: (value: number) => (
                <span className="font-black text-orange-500">${value?.toFixed(2)}</span>
            )
        },
        {
            key: 'quantity',
            label: 'Quantity',
            sortable: true,
            render: (value: number) => value ?? 'N/A'
        },
    ];

    return (
        <div className="min-h-screen bg-zinc-950 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <h1 className="text-5xl font-black mb-2">
                            <span className="text-white">MANAGE</span>
                            <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">{' '}PRODUCTS</span>
                        </h1>
                        <p className="text-zinc-400 text-lg">{products.length} product{products.length !== 1 ? 's' : ''} in your store</p>
                    </motion.div>
                </div>

                {isLoading ? (
                    <div className="bg-zinc-900 border-2 border-zinc-800 p-20 text-center">
                        <div className="inline-block w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-zinc-400 text-lg font-bold">Loading products...</p>
                    </div>
                ) : (
                    <GenericTable columns={columns} data={products} itemsPerPage={10} searchableFields={["name"]} />
                )}
            </div>
        </div>
    );
};

export default MemberProducts;
