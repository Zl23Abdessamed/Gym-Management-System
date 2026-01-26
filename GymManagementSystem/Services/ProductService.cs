using GymManagementSystem.Data;
using GymManagementSystem.DTOs;
using GymManagementSystem.Models;
using Microsoft.EntityFrameworkCore;

namespace GymManagementSystem.Services
{

    public interface IProductService
    {
        public Task<ProductResponseDto> CreateProduct(CreateProductRequestDto createProductRequestDto);
        public Task<ProductResponseDto> GetProductById(Guid productId , Guid gymId);
        public Task<IEnumerable<ProductListResponseDto>> GetProductsByGymId(Guid gymId);

        public Task<ProductResponseDto> UpdateProduct(Guid productId, Guid gymId, UpdateProductRequestDto updateProductRequestDto);
        public Task DeleteProduct(Guid productId , Guid gymId);
        

    }
    public class ProductService : IProductService
    {
        private readonly AppDbContext _context;
        public ProductService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ProductResponseDto> CreateProduct(CreateProductRequestDto createProductRequestDto)
        {
            ArgumentNullException.ThrowIfNull(createProductRequestDto);
            var product = new Product
            {
                Name = createProductRequestDto.Name,
                Description = createProductRequestDto.Description,
                Category = createProductRequestDto.Category,
                Price = createProductRequestDto.Price,
                Quantity = createProductRequestDto.Quantity,
                ImageUrl = createProductRequestDto.ImageUrl,
                GymId = createProductRequestDto.GymId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync();
            return new ProductResponseDto
            {
                ProductId = product.ProductId,
                Name = product.Name,
                Description = product.Description,
                Category = product.Category,
                Price = product.Price,
                Quantity = product.Quantity,
                ImageUrl = product.ImageUrl,
                GymId = product.GymId,
                CreatedAt = product.CreatedAt,
                UpdatedAt = product.UpdatedAt
            };
        }

        public async Task DeleteProduct(Guid productId , Guid gymId)
        {
            var product = await _context.Products.FirstOrDefaultAsync(p => p.ProductId == productId && p.GymId == gymId)
                ?? throw new InvalidOperationException("Product not found.");

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();
        }

        public async Task<ProductResponseDto> GetProductById(Guid productId , Guid gymId)
        {
            var product = await _context.Products.FirstOrDefaultAsync(p => p.ProductId == productId && p.GymId == gymId)
                ?? throw new InvalidOperationException("Product not found.");
            return new ProductResponseDto
            {
                ProductId = product.ProductId,
                Name = product.Name,
                Description = product.Description,
                Category = product.Category,
                Price = product.Price,
                Quantity = product.Quantity,
                ImageUrl = product.ImageUrl,
                GymId = product.GymId,
                CreatedAt = product.CreatedAt,
                UpdatedAt = product.UpdatedAt
            };
        }

        public async Task<IEnumerable<ProductListResponseDto>> GetProductsByGymId(Guid gymId)
        {
            var products = await _context.Products
                .Where(p => p.GymId == gymId)
                .Select(p => new ProductListResponseDto
                {
                    ProductId = p.ProductId,
                    Name = p.Name,
                    Category = p.Category,
                    Price = p.Price,
                    Quantity = p.Quantity,
                    ImageUrl = p.ImageUrl
                }).ToListAsync();

            return products;
        }


        public async Task<ProductResponseDto> UpdateProduct(Guid productId, Guid gymId , UpdateProductRequestDto updateProductRequestDto)
        {
            var product = await _context.Products.FirstOrDefaultAsync(p => p.ProductId == productId && p.GymId == gymId)
                ?? throw new InvalidOperationException("Product not found.");

            product.Name = updateProductRequestDto.Name;
            product.Description = updateProductRequestDto.Description;
            product.Category = updateProductRequestDto.Category ?? product.Category;
            product.Price = updateProductRequestDto.Price ?? product.Price;
            product.Quantity = updateProductRequestDto.Quantity ?? product.Quantity;
            product.ImageUrl = updateProductRequestDto.ImageUrl ?? product.ImageUrl;
            product.UpdatedAt = DateTime.UtcNow; 
            
            await _context.SaveChangesAsync();

            return new ProductResponseDto
            {
                ProductId = product.ProductId,
                Name = product.Name,
                Description = product.Description,
                Category = product.Category,
                Price = product.Price,
                Quantity = product.Quantity,
                ImageUrl = product.ImageUrl,
                GymId = product.GymId,
                CreatedAt = product.CreatedAt,
                UpdatedAt = product.UpdatedAt
            };
        }
    }
}
