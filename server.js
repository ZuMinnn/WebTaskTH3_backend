const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Database giả lập (sử dụng mảng trong bộ nhớ)
let products = [
  { id: 1, name: 'Laptop Dell XPS 13', price: 25000000, quantity: 5 },
  { id: 2, name: 'iPhone 15 Pro Max', price: 32000000, quantity: 10 },
  { id: 3, name: 'Samsung Galaxy S24', price: 22000000, quantity: 8 },
  { id: 4, name: 'iPad Pro M2', price: 28000000, quantity: 6 },
  { id: 5, name: 'MacBook Air M3', price: 35000000, quantity: 4 }
];

let nextId = 6;

// API lấy danh sách sản phẩm
app.get('/api/products', (req, res) => {
  res.json({
    success: true,
    data: products
  });
});

// API thêm sản phẩm mới
app.post('/api/products', (req, res) => {
  const { name, price, quantity } = req.body;

  // Validation
  if (!name || !price || quantity === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng cung cấp đầy đủ thông tin: tên, giá, số lượng'
    });
  }

  if (price <= 0 || quantity < 0) {
    return res.status(400).json({
      success: false,
      message: 'Giá phải lớn hơn 0 và số lượng phải không âm'
    });
  }

  const newProduct = {
    id: nextId++,
    name,
    price: parseFloat(price),
    quantity: parseInt(quantity)
  };

  products.push(newProduct);

  res.status(201).json({
    success: true,
    message: 'Thêm sản phẩm thành công',
    data: newProduct
  });
});

// API xóa sản phẩm theo ID
app.delete('/api/products/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = products.findIndex(p => p.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy sản phẩm'
    });
  }

  const deletedProduct = products.splice(index, 1)[0];

  res.json({
    success: true,
    message: 'Xóa sản phẩm thành công',
    data: deletedProduct
  });
});

// API xóa sản phẩm theo vị trí (index)
app.delete('/api/products/position/:index', (req, res) => {
  const index = parseInt(req.params.index);

  if (index < 0 || index >= products.length) {
    return res.status(404).json({
      success: false,
      message: 'Vị trí không hợp lệ'
    });
  }

  const deletedProduct = products.splice(index, 1)[0];

  res.json({
    success: true,
    message: 'Xóa sản phẩm thành công',
    data: deletedProduct
  });
});

// API cập nhật số lượng sản phẩm
app.put('/api/products/:id/quantity', (req, res) => {
  const id = parseInt(req.params.id);
  const { quantity, action } = req.body;

  const product = products.find(p => p.id === id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy sản phẩm'
    });
  }

  // Xử lý theo action (increase/decrease) hoặc set trực tiếp
  if (action === 'increase') {
    product.quantity += 1;
  } else if (action === 'decrease') {
    if (product.quantity > 0) {
      product.quantity -= 1;
    } else {
      return res.status(400).json({
        success: false,
        message: 'Số lượng không thể nhỏ hơn 0'
      });
    }
  } else if (quantity !== undefined) {
    const newQuantity = parseInt(quantity);
    if (newQuantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Số lượng không thể nhỏ hơn 0'
      });
    }
    product.quantity = newQuantity;
  }

  res.json({
    success: true,
    message: 'Cập nhật số lượng thành công',
    data: product
  });
});

// API cập nhật toàn bộ thông tin sản phẩm
app.put('/api/products/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { name, price, quantity } = req.body;

  const product = products.find(p => p.id === id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy sản phẩm'
    });
  }

  if (name) product.name = name;
  if (price !== undefined) product.price = parseFloat(price);
  if (quantity !== undefined) product.quantity = parseInt(quantity);

  res.json({
    success: true,
    message: 'Cập nhật sản phẩm thành công',
    data: product
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
  console.log(`📦 API endpoint: http://localhost:${PORT}/api/products`);
});

