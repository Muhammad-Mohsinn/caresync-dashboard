import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom';
import Layout from './Layout.jsx';import Login from './pages/Login.jsx';import Dashboard from './pages/Dashboard.jsx';
import Patients from './pages/Patients.jsx';import Doctors from './pages/Doctors.jsx';import Appointments from './pages/Appointments.jsx';
const Guard=({children})=>sessionStorage.getItem('token')?children:<Navigate to="/login" replace/>;
export default function App(){return(<BrowserRouter><Routes>
  <Route path="/login" element={<Login/>}/>
  <Route element={<Guard><Layout/></Guard>}><Route index element={<Dashboard/>}/><Route path="patients" element={<Patients/>}/><Route path="doctors" element={<Doctors/>}/><Route path="appointments" element={<Appointments/>}/></Route>
  <Route path="*" element={<Navigate to="/" replace/>}/></Routes></BrowserRouter>);}
