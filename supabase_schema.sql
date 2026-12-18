-- ============================================================================
-- HỆ THỐNG QUẢN LÝ KẾ HOẠCH & HỒ SƠ NỘI BỘ
-- Schema PostgreSQL chuẩn cho Supabase
-- ============================================================================

-- Kích hoạt extension UUID nếu chưa có
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Định nghĩa các kiểu ENUM nghiệp vụ
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'record_status') THEN
    CREATE TYPE public.record_status AS ENUM (
      'Mới tạo',
      'Đang xử lý',
      'Chờ duyệt',
      'Hoàn thành',
      'Tạm dừng'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'priority_level') THEN
    CREATE TYPE public.priority_level AS ENUM (
      'Cao',
      'Trung bình',
      'Thấp'
    );
  END IF;
END $$;

-- 2. Bảng Danh mục Đơn vị / Phòng ban
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  short_name VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Bảng Hồ sơ / Kế hoạch công việc nội bộ
CREATE TABLE IF NOT EXISTS public.work_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  record_code VARCHAR(40) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  department_id UUID REFERENCES public.departments(id) ON DELETE RESTRICT,
  department_name VARCHAR(150) NOT NULL,
  assignee VARCHAR(120) NOT NULL,
  start_date DATE NOT NULL,
  due_date DATE NOT NULL,
  status public.record_status NOT NULL DEFAULT 'Mới tạo',
  priority public.priority_level NOT NULL DEFAULT 'Trung bình',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_work_records_dates CHECK (due_date >= start_date)
);

-- 4. Chỉ mục tối ưu truy vấn tìm kiếm, lọc và sắp xếp
CREATE INDEX IF NOT EXISTS idx_work_records_code ON public.work_records (record_code);
CREATE INDEX IF NOT EXISTS idx_work_records_department ON public.work_records (department_name);
CREATE INDEX IF NOT EXISTS idx_work_records_status ON public.work_records (status);
CREATE INDEX IF NOT EXISTS idx_work_records_due_date ON public.work_records (due_date);
CREATE INDEX IF NOT EXISTS idx_work_records_created_at ON public.work_records (created_at DESC);

-- 5. Trigger tự động cập nhật cột updated_at khi chỉnh sửa bản ghi
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_work_records_updated_at ON public.work_records;
CREATE TRIGGER trg_work_records_updated_at
  BEFORE UPDATE ON public.work_records
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 6. Cấu hình Row Level Security (RLS) cơ bản cho người dùng đã xác thực
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Cho phép người dùng đăng nhập xem đơn vị" ON public.departments;
CREATE POLICY "Cho phép người dùng đăng nhập xem đơn vị"
  ON public.departments
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Cho phép người dùng đăng nhập thao tác hồ sơ" ON public.work_records;
CREATE POLICY "Cho phép người dùng đăng nhập thao tác hồ sơ"
  ON public.work_records
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 7. Dữ liệu danh mục đơn vị mẫu ban đầu
INSERT INTO public.departments (code, name, short_name)
VALUES
  ('KHTH', 'Phòng Kế hoạch - Tổng hợp', 'KH-TH'),
  ('HCNS', 'Phòng Hành chính - Nhân sự', 'HC-NS'),
  ('TCKT', 'Phòng Tài chính - Kế toán', 'TC-KT'),
  ('CNTT', 'Khối Công nghệ thông tin', 'CNTT'),
  ('PCTT', 'Phòng Pháp chế - Tuân thủ', 'Pháp chế'),
  ('QLDA', 'Ban Quản lý Dự án', 'QLDA')
ON CONFLICT (code) DO NOTHING;
