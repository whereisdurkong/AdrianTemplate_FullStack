CREATE TABLE users_master (
    id_master          INT IDENTITY(1,1) PRIMARY KEY,
	emp_id   NVARCHAR(100)   NOT NULL,
    emp_firstname   NVARCHAR(100)   NOT NULL,
    emp_lastname    NVARCHAR(100)   NOT NULL,
    emp_username    NVARCHAR(50)    NOT NULL,
    emp_email       NVARCHAR(150)   NOT NULL,
    emp_role        NVARCHAR(50)    NULL,
    emp_position    NVARCHAR(100)   NULL,
    emp_password    NVARCHAR(255)   NOT NULL,
    emp_group       NVARCHAR(50)    NULL,
    emp_department  NVARCHAR(100)   NULL,
    is_active       BIT             NOT NULL DEFAULT 1,
    created_at      DATETIME2       NOT NULL DEFAULT SYSDATETIME(),
    updated_at      DATETIME2       NULL,

  
);