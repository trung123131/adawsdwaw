export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Lỗi hệ thống máy chủ';

  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'Kích thước ảnh vượt quá giới hạn 5MB';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'ID dữ liệu không đúng định dạng';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
  } else if (err.code === 11000) {
    statusCode = 409;
    message = 'Dữ liệu đã tồn tại trong hệ thống';
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};