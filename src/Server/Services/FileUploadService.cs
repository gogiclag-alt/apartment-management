using System;
using System.Collections.Generic;
using System.IO;
using System.Threading.Tasks;

namespace ApartmentManagement.Services
{
    public interface IFileUploadService
    {
        Task<List<string>> SaveApartmentPhotosAsync(int apartmentId, IEnumerable<IFormFile> files);
        Task<string> SaveSinglePhotoAsync(int apartmentId, IFormFile file);
        Task DeletePhotoAsync(string relativePath);
        Task<string> GetFullPathAsync(string relativePath);
    }

    public class FileUploadService : IFileUploadService
    {
        private readonly string _baseUploadPath;

        public FileUploadService(string baseUploadPath)
        {
            _baseUploadPath = baseUploadPath;
        }

        public async Task<List<string>> SaveApartmentPhotosAsync(int apartmentId, IEnumerable<IFormFile> files)
        {
            var apartmentDir = GetApartmentDirectory(apartmentId);
            var savedPaths = new List<string>();

            foreach (var file in files)
            {
                var savedPath = await SaveFileAsync(apartmentDir, file);
                savedPaths.Add(savedPath);
            }

            return savedPaths;
        }

        public async Task<string> SaveSinglePhotoAsync(int apartmentId, IFormFile file)
        {
            var apartmentDir = GetApartmentDirectory(apartmentId);
            return await SaveFileAsync(apartmentDir, file);
        }

        public Task DeletePhotoAsync(string relativePath)
        {
            var fullPath = Path.Combine(_baseUploadPath, relativePath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
            if (File.Exists(fullPath))
            {
                File.Delete(fullPath);
            }
            return Task.CompletedTask;
        }

        public Task<string> GetFullPathAsync(string relativePath)
        {
            var fullPath = Path.Combine(_baseUploadPath, relativePath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
            return Task.FromResult(fullPath);
        }

        private string GetApartmentDirectory(int apartmentId)
        {
            var dir = Path.Combine(_baseUploadPath, "apartments", apartmentId.ToString());
            if (!Directory.Exists(dir))
            {
                Directory.CreateDirectory(dir);
            }
            return dir;
        }

        private async Task<string> SaveFileAsync(string directory, IFormFile file)
        {
            var timestamp = DateTime.UtcNow.ToString("yyyyMMddHHmmssfff");
            var safeFileName = Path.GetFileName(file.FileName);
            var newFileName = $"{timestamp}_{safeFileName}";
            var fullPath = Path.Combine(directory, newFileName);

            using (var stream = new FileStream(fullPath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            // Return relative path from wwwroot/uploads
            var relativePath = Path.Combine("apartments", Path.GetFileName(directory), newFileName)
                .Replace(Path.DirectorySeparatorChar, '/');

            return relativePath;
        }
    }
}
