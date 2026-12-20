require('dotenv').config();const fs=require('fs'),mysql=require('mysql2/promise'),bcrypt=require('bcryptjs');
(async()=>{
  const db=await mysql.createConnection({host:process.env.DB_HOST||'localhost',user:process.env.DB_USER||'root',password:process.env.DB_PASSWORD||'',multipleStatements:true});
  await db.query(fs.readFileSync(__dirname+'/schema.sql','utf8'));await db.query('USE '+(process.env.DB_NAME||'caresync'));
  const [[{n}]]=await db.query('SELECT COUNT(*) n FROM users');
  if(!n){
    await db.query('INSERT INTO users(name,email,password_hash,role) VALUES ?',[[['Admin','admin@caresync.pk',bcrypt.hashSync('Admin@12345',12),'admin'],['Reception','reception@caresync.pk',bcrypt.hashSync('Reception@123',12),'receptionist']]]);
    await db.query('INSERT INTO departments(name) VALUES ?',[[['Cardiology'],['Pediatrics'],['Orthopedics'],['General Medicine']]]);
    await db.query('INSERT INTO doctors(name,department_id,phone,fee,available_days) VALUES ?',[[['Dr. Imran Sheikh',1,'+92 300 1000001',3500,'Mon, Wed, Fri'],['Dr. Ayesha Tariq',2,'+92 300 1000002',2500,'Mon - Thu'],['Dr. Usman Farooq',3,'+92 300 1000003',3000,'Tue, Thu, Sat'],['Dr. Sana Malik',4,'+92 300 1000004',2000,'Mon - Sat']]]);
    await db.query('INSERT INTO patients(name,gender,dob,blood_group,phone,email,city) VALUES ?',[[
      ['Ali Raza','Male','1990-04-12','B+','+92 301 1111111','ali@example.com','Lahore'],['Sara Khan','Female','1995-09-30','O+','+92 302 2222222','sara@example.com','Karachi'],
      ['Hamza Malik','Male','1984-01-18','A+','+92 303 3333333','hamza@example.com','Islamabad'],['Ayesha Noor','Female','2001-07-22','AB+','+92 304 4444444','ayesha@example.com','Multan'],
      ['Bilal Ahmed','Male','1978-11-05','O-','+92 305 5555555','bilal@example.com','Faisalabad'],['Fatima Zahra','Female','1999-03-14','A-','+92 306 6666666','fatima@example.com','Peshawar'],
      ['Usman Ghani','Male','1969-12-01','B-','+92 307 7777777','usman@example.com','Quetta'],['Hira Aslam','Female','2010-06-09','O+','+92 308 8888888','hira@example.com','Sialkot']]]);
    await db.query(`INSERT INTO appointments(patient_id,doctor_id,appt_date,appt_time,reason,status,fee) VALUES
      (1,1,CURDATE(),'10:00','Chest pain check','scheduled',3500),(2,2,CURDATE(),'11:30','Child vaccination','scheduled',2500),(3,3,CURDATE()-INTERVAL 1 DAY,'09:30','Knee pain','completed',3000),
      (4,4,CURDATE()-INTERVAL 1 DAY,'12:00','Fever','completed',2000),(5,1,CURDATE()-INTERVAL 2 DAY,'10:30','Blood pressure','completed',3500),(6,4,CURDATE()-INTERVAL 3 DAY,'13:00','Checkup','completed',2000),
      (7,3,CURDATE()-INTERVAL 4 DAY,'15:00','Back pain','cancelled',3000),(8,2,CURDATE()+INTERVAL 1 DAY,'10:00','Follow-up','scheduled',2500)`);
  }
  console.log('Database ready: caresync');await db.end();
})().catch(e=>{console.error('Setup failed:',e.message);process.exit(1);});
