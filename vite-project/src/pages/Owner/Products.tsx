import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaPlus } from 'react-icons/fa';
import { productApi } from '../../utils/product';
import type { ColumnDefinition } from '../../types/types';
import type { ProductListResponseDto, CreateProductRequestDto, UpdateProductRequestDto } from '../../types/product';
import ProductModal from '../../components/Products/ProductModal';
import GenericTable from '../../components/Main/GenericTable';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import type { User } from '../../types/user';
import { NumberToProductCategory } from '../../types/product';
import { userApi } from '../../utils/user';

const Products = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<ProductListResponseDto | null>(null);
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

    const handleAddProduct = () => {
        setSelectedProduct(null);
        setIsModalOpen(true);
    };

    const handleUpdateProduct = (product: ProductListResponseDto) => {
        setSelectedProduct(product);
        setIsModalOpen(true);
    };

    const deleteProductMutation = useMutation({
        mutationFn: ({ productId, gymId }: { productId: string; gymId: string }) => productApi.remove(productId, gymId),
        onMutate: async ({ productId }) => {
            await queryClient.cancelQueries({ queryKey: ['products'] });
            const previousProducts = queryClient.getQueryData<ProductListResponseDto[]>(['products']);
            queryClient.setQueryData<ProductListResponseDto[]>(['products'], (old = []) => old.filter(p => p.productId !== productId));
            return { previousProducts };
        },
        onError: (error, _vars, context) => {
            if (context?.previousProducts) {
                queryClient.setQueryData(['products'], context.previousProducts);
            }
            console.error('Error deleting product:', error);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
        }
    });

    const handleDeleteProduct = (product: ProductListResponseDto) => {
        deleteProductMutation.mutate({ productId: product.productId, gymId: gymId || "" });
    };

    const createProductMutation = useMutation({
        mutationFn: (data: CreateProductRequestDto) => productApi.create(data),
        onMutate: async (newProduct) => {
            await queryClient.cancelQueries({ queryKey: ['products'] });
            const previousProducts = queryClient.getQueryData<ProductListResponseDto[]>(['products']);
            const optimisticProduct: ProductListResponseDto = {
                productId: `temp-${Date.now()}`,
                name: newProduct.name,
                category: newProduct.category,
                price: newProduct.price,
                quantity: newProduct.quantity ?? 0,
                imageUrl: newProduct.imageUrl ?? '',
            };
            queryClient.setQueryData<ProductListResponseDto[]>(['products'], (old = []) => [...old, optimisticProduct]);
            return { previousProducts };
        },
        onError: (error, _newProduct, context) => {
            if (context?.previousProducts) {
                queryClient.setQueryData(['products'], context.previousProducts);
            }
            console.error('Error creating product:', error);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
        }
    });

    const updateProductMutation = useMutation({
        mutationFn: ({ productId, gymId, data }: { productId: string; gymId: string; data: UpdateProductRequestDto }) => productApi.update(productId, gymId, data),
        onMutate: async (updated) => {
            await queryClient.cancelQueries({ queryKey: ['products'] });
            const previousProducts = queryClient.getQueryData<ProductListResponseDto[]>(['products']);
            queryClient.setQueryData<ProductListResponseDto[]>(['products'], (old = []) =>
                old.map(p => p.productId === updated.productId ? { ...p, ...(updated.data.name !== undefined && { name: (updated.data.name as any) }), ...(updated.data.category !== undefined && { category: (updated.data.category as any) }), ...(updated.data.price !== undefined && { price: (updated.data.price as any) }), ...(updated.data.quantity !== undefined && { quantity: (updated.data.quantity as any) }), ...(updated.data.imageUrl !== undefined && { imageUrl: (updated.data.imageUrl as any) }) } : p)
            );
            return { previousProducts };
        },
        onError: (error, _vars, context) => {
            if (context?.previousProducts) {
                queryClient.setQueryData(['products'], context.previousProducts);
            }
            console.error('Error updating product:', error);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
        }
    });

    const handleSubmitProduct = async (data: CreateProductRequestDto | UpdateProductRequestDto) => {
        try {
            if ('gymId' in data) {
                await createProductMutation.mutateAsync(data as CreateProductRequestDto);
            } else {
                if (!selectedProduct) throw new Error('No product selected for update');
                await updateProductMutation.mutateAsync({ productId: selectedProduct.productId, gymId: gymId || "", data: data as UpdateProductRequestDto });
            }
            setIsModalOpen(false);
        } catch (error: any) {
            console.error("Error submitting product:", error);
            console.log("VALIDATION ERRORS:", error?.response?.data);
            throw error;
        }
    };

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

                    <motion.button initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleAddProduct} className="bg-orange-500 text-black px-6 py-4 font-black text-lg flex items-center gap-3 hover:bg-orange-600 transition-colors">
                        <FaPlus className="text-xl" />
                        <span>ADD PRODUCT</span>
                    </motion.button>
                </div>

                {isLoading ? (
                    <div className="bg-zinc-900 border-2 border-zinc-800 p-20 text-center">
                        <div className="inline-block w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-zinc-400 text-lg font-bold">Loading products...</p>
                    </div>
                ) : (
                    <GenericTable columns={columns} data={products} onUpdate={handleUpdateProduct} onDelete={handleDeleteProduct} itemsPerPage={10} searchableFields={["name"]} />
                )}

                <ProductModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setSelectedProduct(null); }} onSubmit={handleSubmitProduct} product={selectedProduct} gymId={gymId || ""} />
            </div>
        </div>
    );
};

export default Products;
