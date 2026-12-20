require('dotenv').config();
const express=require('express'),helmet=require('helmet'),cors=require('cors'),rateLimit=require('express-rate-limit');
const bcrypt=require('bcryptjs'),jwt=require('jsonwebtoken');const {body,param,validationResult}=require('express-validator');
const db=require('./db');const SECRET=process.env.JWT_SECRET||'dev-secret-change-me';
const app=express();app.use(helmet());app.use(cors({origin:process.env.CLIENT_URL||'http://localhost:5173'}));app.use(express.json({limit:'10kb'}));
const limiter=rateLimit({windowMs:15*60*1000,max:process.env.NODE_ENV==='test'?1000:20});
const check=(q,s,n)=>{const e=validationResult(q);return e.isEmpty()?n():s.status(400).json({error:e.array()[0].msg});};
const auth=(q,s,n)=>{try{q.user=jwt.verify((q.headers.authorization||'').replace('Bearer ',''),SECRET);n();}catch{s.status(401).json({error:'Unauthorized'});}};
const admin=(q,s,n)=>q.user.role==='admin'?n():s.status(403).json({error:'Forbidden'});
const wrap=f=>(q,s,n)=>f(q,s,n).catch(()=>s.status(500).json({error:'Server error'}));

app.post('/api/auth/login',limiter,[body('email').isEmail().normalizeEmail(),body('password').isString().notEmpty()],check,wrap(async(q,s)=>{
  const [[u]]=await db.query('SELECT * FROM users WHERE email=?',[q.body.email]);
  if(!u||!bcrypt.compareSync(q.body.password,u.password_hash))return s.status(401).json({error:'Invalid email or password'});
  s.json({token:jwt.sign({id:u.id,role:u.role},SECRET,{expiresIn:'1h'}),user:{name:u.name,role:u.role}});}));

app.get('/api/dashboard',auth,wrap(async(q,s)=>{
  const [[c]]=await db.query("SELECT (SELECT COUNT(*) FROM patients) patients,(SELECT COUNT(*) FROM doctors) doctors,(SELECT COUNT(*) FROM appointments WHERE appt_date=CURDATE()) today,(SELECT COALESCE(SUM(fee),0) FROM appointments WHERE status='completed') revenue");
  const [daily]=await db.query("SELECT DATE_FORMAT(appt_date,'%d %b') day,COUNT(*) count FROM appointments WHERE appt_date>=CURDATE()-INTERVAL 6 DAY GROUP BY appt_date ORDER BY appt_date");
  const [status]=await db.query('SELECT status,COUNT(*) count FROM appointments GROUP BY status');
  s.json({...c,daily,status});}));

const pv=[body('name').trim().isLength({min:3,max:40}).escape(),body('gender').isIn(['Male','Female','Other']),body('dob').isISO8601(),body('blood_group').isIn(['A+','A-','B+','B-','AB+','AB-','O+','O-']),
  body('phone').matches(/^[0-9+\-\s]{7,20}$/).withMessage('Invalid phone'),body('email').optional({checkFalsy:true}).isEmail().normalizeEmail(),body('city').trim().isLength({min:2,max:30}).escape()];
app.get('/api/patients',auth,wrap(async(q,s)=>{const t='%'+(q.query.search||'').slice(0,40)+'%';
  const [r]=await db.query('SELECT * FROM patients WHERE name LIKE ? OR city LIKE ? ORDER BY id DESC',[t,t]);s.json(r);}));
app.post('/api/patients',auth,pv,check,wrap(async(q,s)=>{const b=q.body;
  const [r]=await db.query('INSERT INTO patients(name,gender,dob,blood_group,phone,email,city) VALUES(?,?,?,?,?,?,?)',[b.name,b.gender,b.dob,b.blood_group,b.phone,b.email||null,b.city]);s.status(201).json({id:r.insertId});}));
app.delete('/api/patients/:id',auth,admin,param('id').isInt(),check,wrap(async(q,s)=>{await db.query('DELETE FROM patients WHERE id=?',[q.params.id]);s.json({ok:true});}));

app.get('/api/doctors',auth,wrap(async(q,s)=>{const [r]=await db.query('SELECT d.*,dp.name department FROM doctors d JOIN departments dp ON dp.id=d.department_id ORDER BY d.id');s.json(r);}));
app.get('/api/appointments',auth,wrap(async(q,s)=>{const [r]=await db.query('SELECT a.id,a.appt_date,a.appt_time,a.reason,a.status,a.fee,p.name patient,d.name doctor FROM appointments a JOIN patients p ON p.id=a.patient_id JOIN doctors d ON d.id=a.doctor_id ORDER BY a.appt_date DESC,a.appt_time DESC');s.json(r);}));
app.post('/api/appointments',auth,[body('patient_id').isInt({min:1}),body('doctor_id').isInt({min:1}),body('appt_date').isISO8601(),body('appt_time').matches(/^\d{2}:\d{2}$/),body('reason').optional().trim().isLength({max:100}).escape()],check,wrap(async(q,s)=>{
  const b=q.body;const [[doc]]=await db.query('SELECT fee FROM doctors WHERE id=?',[b.doctor_id]);
  if(!doc)return s.status(400).json({error:'Doctor not found'});
  const [[busy]]=await db.query("SELECT 1 x FROM appointments WHERE doctor_id=? AND appt_date=? AND appt_time=? AND status!='cancelled'",[b.doctor_id,b.appt_date,b.appt_time]);
  if(busy)return s.status(409).json({error:'Doctor already booked at this time'});
  const [r]=await db.query('INSERT INTO appointments(patient_id,doctor_id,appt_date,appt_time,reason,fee) VALUES(?,?,?,?,?,?)',[b.patient_id,b.doctor_id,b.appt_date,b.appt_time,b.reason||null,doc.fee]);
  s.status(201).json({id:r.insertId});}));
app.patch('/api/appointments/:id',auth,[param('id').isInt(),body('status').isIn(['scheduled','completed','cancelled'])],check,wrap(async(q,s)=>{
  await db.query('UPDATE appointments SET status=? WHERE id=?',[q.body.status,q.params.id]);s.json({ok:true});}));
module.exports=app;
if(require.main===module)app.listen(process.env.PORT||5001,()=>console.log('API on http://localhost:'+(process.env.PORT||5001)));
