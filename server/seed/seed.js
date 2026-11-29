import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Recipe from '../models/Recipe.js';
import Review from '../models/Review.js';
import MealPlan from '../models/MealPlan.js';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany(),
      Category.deleteMany(),
      Recipe.deleteMany(),
      Review.deleteMany(),
      MealPlan.deleteMany(),
    ]);

    const admin = await User.create({
      name: 'Quản trị viên',
      email: 'admin@cook.vn',
      password: 'password123',
      role: 'admin',
    });

    const member = await User.create({
      name: 'Đầu bếp Minh Anh',
      email: 'member@cook.vn',
      password: 'password123',
      role: 'member',
    });

    const [monChinh, khaiVi, trangMieng, doUong] = await Category.insertMany([
      { name: 'Món chính', description: 'Các món ăn no trong bữa cơm gia đình' },
      { name: 'Khai vị', description: 'Gỏi, nộm, món ăn nhẹ kích thích vị giác' },
      { name: 'Tráng miệng', description: 'Chè, bánh ngọt sau bữa ăn' },
      { name: 'Đồ uống', description: 'Trà, nước ép thanh nhiệt' },
    ]);

    const recipes = await Recipe.insertMany([
      {
        title: 'Trứng chiên cà chua kiểu truyền thống',
        description: 'Món ăn quốc dân nhanh gọn, đậm đà đưa cơm chỉ mất 10 phút chế biến.',
        categoryId: monChinh._id,
        authorId: member._id,
        cookTime: 10,
        difficulty: 'Dễ',
        servings: 2,
        status: 'approved',
        avgRating: 4.8,
        reviewCount: 1,
        ingredients: [
          { name: 'Trứng gà', normalizedName: 'trứng gà', quantity: 3, unit: 'quả' },
          { name: 'Cà chua', normalizedName: 'cà chua', quantity: 2, unit: 'quả' },
          { name: 'Hành lá', normalizedName: 'hành lá', quantity: 20, unit: 'gram' },
          { name: 'Nước mắm', normalizedName: 'nước mắm', quantity: 1, unit: 'thìa canh' },
        ],
        steps: [
          { stepNumber: 1, instruction: 'Đập trứng ra bát, thêm chút nước mắm và đánh tan.' },
          { stepNumber: 2, instruction: 'Cà chua rửa sạch, thái múi cau. Phi thơm hành rồi xào mềm cà chua.' },
          { stepNumber: 3, instruction: 'Đổ trứng vào đảo đều trên lửa vừa đến khi chín tới, rắc hành lá.' },
        ],
      },
      {
        title: 'Gỏi cuốn tôm thịt thanh mát',
        description: 'Món khai vị ít dầu mỡ, kết hợp tôm tươi, thịt ba chỉ luộc và rau sống.',
        categoryId: khaiVi._id,
        authorId: member._id,
        cookTime: 25,
        difficulty: 'Dễ',
        servings: 4,
        status: 'approved',
        avgRating: 5.0,
        reviewCount: 1,
        ingredients: [
          { name: 'Tôm tươi', normalizedName: 'tôm tươi', quantity: 300, unit: 'gram' },
          { name: 'Thịt ba chỉ', normalizedName: 'thịt ba chỉ', quantity: 300, unit: 'gram' },
          { name: 'Bánh tráng', normalizedName: 'bánh tráng', quantity: 1, unit: 'gói' },
          { name: 'Bún tươi', normalizedName: 'bún tươi', quantity: 200, unit: 'gram' },
        ],
        steps: [
          { stepNumber: 1, instruction: 'Luộc chín thịt ba chỉ và tôm, sau đó thái lát mỏng.' },
          { stepNumber: 2, instruction: 'Làm ẩm bánh tráng, xếp rau sống, bún, thịt và tôm rồi cuộn chặt tay.' },
        ],
      },
      {
        title: 'Thịt kho trứng cút nước dừa',
        description: 'Thịt mềm rục thấm đẫm nước dừa tươi, màu cánh gián đẹp mắt.',
        categoryId: monChinh._id,
        authorId: admin._id,
        cookTime: 45,
        difficulty: 'Trung bình',
        servings: 4,
        status: 'approved',
        avgRating: 4.5,
        reviewCount: 0,
        ingredients: [
          { name: 'Thịt ba chỉ', normalizedName: 'thịt ba chỉ', quantity: 500, unit: 'gram' },
          { name: 'Trứng cút', normalizedName: 'trứng cút', quantity: 15, unit: 'quả' },
          { name: 'Nước dừa tươi', normalizedName: 'nước dừa tươi', quantity: 400, unit: 'ml' },
          { name: 'Nước mắm', normalizedName: 'nước mắm', quantity: 3, unit: 'thìa canh' },
        ],
        steps: [
          { stepNumber: 1, instruction: 'Thịt cắt miếng vuông vừa ăn, ướp hành tỏi băm và nước mắm 20 phút.' },
          { stepNumber: 2, instruction: 'Luộc chín trứng cút, bóc vỏ. Thắng nước màu rồi đảo săn thịt.' },
          { stepNumber: 3, instruction: 'Đổ nước dừa vào kho lửa nhỏ 30 phút cho mềm, thả trứng cút vào đun thêm 10 phút.' },
        ],
      },
      {
        title: 'Chè hạt sen long nhãn',
        description: 'Món tráng miệng thanh nhiệt, giúp ngủ ngon và giải nhiệt mùa hè.',
        categoryId: trangMieng._id,
        authorId: member._id,
        cookTime: 35,
        difficulty: 'Dễ',
        servings: 3,
        status: 'approved',
        avgRating: 0,
        reviewCount: 0,
        ingredients: [
          { name: 'Hạt sen tươi', normalizedName: 'hạt sen tươi', quantity: 200, unit: 'gram' },
          { name: 'Nhãn lồng', normalizedName: 'nhãn lồng', quantity: 300, unit: 'gram' },
          { name: 'Đường phèn', normalizedName: 'đường phèn', quantity: 100, unit: 'gram' },
        ],
        steps: [
          { stepNumber: 1, instruction: 'Ninh hạt sen với nước cho mềm bở nhưng không nát.' },
          { stepNumber: 2, instruction: 'Bóc nhãn bỏ hạt, lồng hạt sen vào bên trong cùi nhãn.' },
          { stepNumber: 3, instruction: 'Nấu tan đường phèn với nước luộc sen, thả nhãn bọc sen vào đun sôi nhẹ rồi tắt bếp.' },
        ],
      },
      {
        title: 'Trà đào cam sả',
        description: 'Thức uống giải khát chuẩn vị quán cà phê ngay tại nhà.',
        categoryId: doUong._id,
        authorId: member._id,
        cookTime: 15,
        difficulty: 'Dễ',
        servings: 2,
        status: 'approved',
        avgRating: 0,
        reviewCount: 0,
        ingredients: [
          { name: 'Trà túi lọc', normalizedName: 'trà túi lọc', quantity: 2, unit: 'túi' },
          { name: 'Sả cây', normalizedName: 'sả cây', quantity: 3, unit: 'cây' },
          { name: 'Cam vàng', normalizedName: 'cam vàng', quantity: 1, unit: 'quả' },
        ],
        steps: [
          { stepNumber: 1, instruction: 'Đập dập sả đun sôi với 400ml nước, sau đó dùng nước này ủ trà 5 phút.' },
          { stepNumber: 2, instruction: 'Vắt nửa quả cam lấy nước, nửa còn lại thái lát trang trí. Lắc đều với đá.' },
        ],
      },
      {
        title: 'Bò lúc lắc khoai tây chiên (Chờ duyệt)',
        description: 'Công thức mới do thành viên gửi lên để kiểm thử chức năng duyệt bài của Admin.',
        categoryId: monChinh._id,
        authorId: member._id,
        cookTime: 30,
        difficulty: 'Khó',
        servings: 2,
        status: 'pending',
        ingredients: [
          { name: 'Thịt thăn bò', normalizedName: 'thịt thăn bò', quantity: 300, unit: 'gram' },
          { name: 'Khoai tây', normalizedName: 'khoai tây', quantity: 2, unit: 'củ' },
        ],
        steps: [
          { stepNumber: 1, instruction: 'Thái bò quân cờ, ướp tiêu tỏi dầu hào.' },
          { stepNumber: 2, instruction: 'Áp chảo lửa lớn thật nhanh để thịt mềm mọng nước.' },
        ],
      },
    ]);

    await Review.insertMany([
      {
        recipeId: recipes[0]._id,
        userId: admin._id,
        rating: 5,
        comment: 'Rất dễ làm, làm theo đúng công thức trứng mềm ngon!',
      },
      {
        recipeId: recipes[1]._id,
        userId: admin._id,
        rating: 5,
        comment: 'Cuối tuần cả nhà mình đều thích món này.',
      },
    ]);

    console.log('Seed dữ liệu thành công!');
    process.exit(0);
  } catch (error) {
    console.error('Lỗi seed dữ liệu:', error);
    process.exit(1);
  }
};

seedData();