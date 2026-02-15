import React, { useState, useEffect } from 'react';
import { Calendar, Users, Activity, Plus, Search, X, Clock, FileText, Phone, Mail, Save, Trash2, ChevronLeft, Menu } from 'lucide-react';

export default function LeorioClinicApp() {
  const [activeView, setActiveView] = useState('dashboard');
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Load data from storage on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [patientsData, appointmentsData, treatmentsData] = await Promise.all([
        window.storage.get('clinic_patients', false).catch(() => null),
        window.storage.get('clinic_appointments', false).catch(() => null),
        window.storage.get('clinic_treatments', false).catch(() => null)
      ]);

      if (patientsData?.value) setPatients(JSON.parse(patientsData.value));
      if (appointmentsData?.value) setAppointments(JSON.parse(appointmentsData.value));
      if (treatmentsData?.value) setTreatments(JSON.parse(treatmentsData.value));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveData = async (key, data) => {
    try {
      await window.storage.set(key, JSON.stringify(data), false);
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const addPatient = (patientData) => {
    const newPatient = {
      id: Date.now().toString(),
      ...patientData,
      createdAt: new Date().toISOString()
    };
    const updated = [...patients, newPatient];
    setPatients(updated);
    saveData('clinic_patients', updated);
  };

  const updatePatient = (id, patientData) => {
    const updated = patients.map(p => p.id === id ? { ...p, ...patientData } : p);
    setPatients(updated);
    saveData('clinic_patients', updated);
  };

  const deletePatient = (id) => {
    const updated = patients.filter(p => p.id !== id);
    setPatients(updated);
    saveData('clinic_patients', updated);
    
    // Also delete related appointments and treatments
    const updatedAppointments = appointments.filter(a => a.patientId !== id);
    const updatedTreatments = treatments.filter(t => t.patientId !== id);
    setAppointments(updatedAppointments);
    setTreatments(updatedTreatments);
    saveData('clinic_appointments', updatedAppointments);
    saveData('clinic_treatments', updatedTreatments);
  };

  const addAppointment = (appointmentData) => {
    const newAppointment = {
      id: Date.now().toString(),
      ...appointmentData,
      createdAt: new Date().toISOString()
    };
    const updated = [...appointments, newAppointment];
    setAppointments(updated);
    saveData('clinic_appointments', updated);
  };

  const updateAppointment = (id, appointmentData) => {
    const updated = appointments.map(a => a.id === id ? { ...a, ...appointmentData } : a);
    setAppointments(updated);
    saveData('clinic_appointments', updated);
  };

  const deleteAppointment = (id) => {
    const updated = appointments.filter(a => a.id !== id);
    setAppointments(updated);
    saveData('clinic_appointments', updated);
  };

  const addTreatment = (treatmentData) => {
    const newTreatment = {
      id: Date.now().toString(),
      ...treatmentData,
      createdAt: new Date().toISOString()
    };
    const updated = [...treatments, newTreatment];
    setTreatments(updated);
    saveData('clinic_treatments', updated);
  };

  const updateTreatment = (id, treatmentData) => {
    const updated = treatments.map(t => t.id === id ? { ...t, ...treatmentData } : t);
    setTreatments(updated);
    saveData('clinic_treatments', updated);
  };

  const deleteTreatment = (id) => {
    const updated = treatments.filter(t => t.id !== id);
    setTreatments(updated);
    saveData('clinic_treatments', updated);
  };

  // Filter data based on search
  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.phone?.includes(searchTerm) ||
    p.hunterType?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTodaysAppointments = () => {
    const today = new Date().toISOString().split('T')[0];
    return appointments.filter(a => a.date === today).sort((a, b) => a.time.localeCompare(b.time));
  };

  const getUpcomingAppointments = () => {
    const today = new Date().toISOString().split('T')[0];
    return appointments
      .filter(a => a.date >= today)
      .sort((a, b) => {
        const dateCompare = a.date.localeCompare(b.date);
        return dateCompare !== 0 ? dateCompare : a.time.localeCompare(b.time);
      })
      .slice(0, 5);
  };

  const getPatientName = (patientId) => {
    const patient = patients.find(p => p.id === patientId);
    return patient ? patient.name : 'Unknown Patient';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-emerald-700 font-medium">Loading Clinic Data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 pb-20">
      {/* Header */}
      <header className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-4 shadow-lg sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-bold">Leorio's Clinic</h1>
              <p className="text-xs text-emerald-100">Hunter Medical Services</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="p-2 hover:bg-white/20 rounded-lg transition">
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4 max-w-2xl mx-auto">
        {activeView === 'dashboard' && (
          <DashboardView
            patients={patients}
            appointments={getTodaysAppointments()}
            upcomingAppointments={getUpcomingAppointments()}
            treatments={treatments}
            getPatientName={getPatientName}
            onNavigate={setActiveView}
            onSelectPatient={setSelectedPatient}
            setShowModal={setShowModal}
            setModalType={setModalType}
          />
        )}

        {activeView === 'patients' && (
          <PatientsView
            patients={filteredPatients}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            onSelectPatient={(patient) => {
              setSelectedPatient(patient);
              setActiveView('patientDetail');
            }}
            onAddPatient={() => {
              setModalType('addPatient');
              setShowModal(true);
            }}
          />
        )}

        {activeView === 'appointments' && (
          <AppointmentsView
            appointments={appointments}
            getPatientName={getPatientName}
            onAddAppointment={() => {
              setModalType('addAppointment');
              setShowModal(true);
            }}
            onEditAppointment={(appointment) => {
              setSelectedPatient(appointment);
              setModalType('editAppointment');
              setShowModal(true);
            }}
            onDeleteAppointment={deleteAppointment}
          />
        )}

        {activeView === 'treatments' && (
          <TreatmentsView
            treatments={treatments}
            getPatientName={getPatientName}
            onAddTreatment={() => {
              setModalType('addTreatment');
              setShowModal(true);
            }}
            onEditTreatment={(treatment) => {
              setSelectedPatient(treatment);
              setModalType('editTreatment');
              setShowModal(true);
            }}
            onDeleteTreatment={deleteTreatment}
          />
        )}

        {activeView === 'patientDetail' && selectedPatient && (
          <PatientDetailView
            patient={selectedPatient}
            appointments={appointments.filter(a => a.patientId === selectedPatient.id)}
            treatments={treatments.filter(t => t.patientId === selectedPatient.id)}
            onBack={() => {
              setActiveView('patients');
              setSelectedPatient(null);
            }}
            onEdit={() => {
              setModalType('editPatient');
              setShowModal(true);
            }}
            onDelete={() => {
              deletePatient(selectedPatient.id);
              setActiveView('patients');
              setSelectedPatient(null);
            }}
            onAddAppointment={() => {
              setModalType('addAppointment');
              setShowModal(true);
            }}
            onAddTreatment={() => {
              setModalType('addTreatment');
              setShowModal(true);
            }}
          />
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
        <div className="flex justify-around max-w-2xl mx-auto">
          <NavButton
            icon={Activity}
            label="Dashboard"
            active={activeView === 'dashboard'}
            onClick={() => setActiveView('dashboard')}
          />
          <NavButton
            icon={Users}
            label="Patients"
            active={activeView === 'patients' || activeView === 'patientDetail'}
            onClick={() => setActiveView('patients')}
          />
          <NavButton
            icon={Calendar}
            label="Appointments"
            active={activeView === 'appointments'}
            onClick={() => setActiveView('appointments')}
          />
          <NavButton
            icon={FileText}
            label="Treatments"
            active={activeView === 'treatments'}
            onClick={() => setActiveView('treatments')}
          />
        </div>
      </nav>

      {/* Modals */}
      {showModal && (
        <Modal onClose={() => setShowModal(false)}>
          {modalType === 'addPatient' && (
            <PatientForm
              onSave={(data) => {
                addPatient(data);
                setShowModal(false);
              }}
              onCancel={() => setShowModal(false)}
            />
          )}
          {modalType === 'editPatient' && (
            <PatientForm
              patient={selectedPatient}
              onSave={(data) => {
                updatePatient(selectedPatient.id, data);
                setSelectedPatient({ ...selectedPatient, ...data });
                setShowModal(false);
              }}
              onCancel={() => setShowModal(false)}
            />
          )}
          {modalType === 'addAppointment' && (
            <AppointmentForm
              patients={patients}
              preselectedPatientId={selectedPatient?.id}
              onSave={(data) => {
                addAppointment(data);
                setShowModal(false);
              }}
              onCancel={() => setShowModal(false)}
            />
          )}
          {modalType === 'editAppointment' && (
            <AppointmentForm
              patients={patients}
              appointment={selectedPatient}
              onSave={(data) => {
                updateAppointment(selectedPatient.id, data);
                setShowModal(false);
              }}
              onCancel={() => setShowModal(false)}
            />
          )}
          {modalType === 'addTreatment' && (
            <TreatmentForm
              patients={patients}
              preselectedPatientId={selectedPatient?.id}
              onSave={(data) => {
                addTreatment(data);
                setShowModal(false);
              }}
              onCancel={() => setShowModal(false)}
            />
          )}
          {modalType === 'editTreatment' && (
            <TreatmentForm
              patients={patients}
              treatment={selectedPatient}
              onSave={(data) => {
                updateTreatment(selectedPatient.id, data);
                setShowModal(false);
              }}
              onCancel={() => setShowModal(false)}
            />
          )}
        </Modal>
      )}
    </div>
  );
}

// Dashboard View Component
function DashboardView({ patients, appointments, upcomingAppointments, treatments, getPatientName, onNavigate, setShowModal, setModalType }) {
  const activePatients = patients.length;
  const todayAppointments = appointments.length;
  const activeTreatments = treatments.filter(t => t.status === 'ongoing').length;

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard
          icon={Users}
          label="Patients"
          value={activePatients}
          color="emerald"
          onClick={() => onNavigate('patients')}
        />
        <StatCard
          icon={Calendar}
          label="Today"
          value={todayAppointments}
          color="blue"
          onClick={() => onNavigate('appointments')}
        />
        <StatCard
          icon={Activity}
          label="Active Rx"
          value={activeTreatments}
          color="purple"
          onClick={() => onNavigate('treatments')}
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <h2 className="text-lg font-bold text-gray-800 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => {
              setModalType('addPatient');
              setShowModal(true);
            }}
            className="flex items-center gap-2 p-3 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition"
          >
            <Plus className="w-5 h-5" />
            <span className="font-medium text-sm">New Patient</span>
          </button>
          <button
            onClick={() => {
              setModalType('addAppointment');
              setShowModal(true);
            }}
            className="flex items-center gap-2 p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition"
          >
            <Calendar className="w-5 h-5" />
            <span className="font-medium text-sm">Schedule</span>
          </button>
        </div>
      </div>

      {/* Today's Appointments */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-800">Today's Schedule</h2>
          <button
            onClick={() => onNavigate('appointments')}
            className="text-sm text-emerald-600 font-medium"
          >
            View All
          </button>
        </div>
        {appointments.length === 0 ? (
          <p className="text-gray-500 text-center py-4 text-sm">No appointments today</p>
        ) : (
          <div className="space-y-2">
            {appointments.slice(0, 3).map(apt => (
              <div key={apt.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Clock className="w-5 h-5 text-emerald-600" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{getPatientName(apt.patientId)}</p>
                  <p className="text-sm text-gray-600">{apt.reason}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-emerald-600">{apt.time}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming Appointments */}
      {upcomingAppointments.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-4">
          <h2 className="text-lg font-bold text-gray-800 mb-3">Upcoming</h2>
          <div className="space-y-2">
            {upcomingAppointments.map(apt => (
              <div key={apt.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{getPatientName(apt.patientId)}</p>
                  <p className="text-xs text-gray-600">
                    {new Date(apt.date).toLocaleDateString()} at {apt.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Patients View Component
function PatientsView({ patients, searchTerm, setSearchTerm, onSelectPatient, onAddPatient }) {
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search patients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>
        <button
          onClick={onAddPatient}
          className="bg-emerald-600 text-white p-3 rounded-xl hover:bg-emerald-700 transition shadow-md"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <div className="space-y-3">
        {patients.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-8 text-center">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">No patients yet</p>
            <button
              onClick={onAddPatient}
              className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition"
            >
              Add First Patient
            </button>
          </div>
        ) : (
          patients.map(patient => (
            <div
              key={patient.id}
              onClick={() => onSelectPatient(patient)}
              className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900">{patient.name}</h3>
                  <p className="text-sm text-gray-600">{patient.age} years • {patient.gender}</p>
                  {patient.hunterType && (
                    <span className="inline-block mt-1 px-2 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-full font-medium">
                      {patient.hunterType} Hunter
                    </span>
                  )}
                </div>
                <div className="text-right">
                  {patient.phone && (
                    <p className="text-sm text-gray-600 flex items-center gap-1 justify-end">
                      <Phone className="w-3 h-3" />
                      {patient.phone}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// Patient Detail View
function PatientDetailView({ patient, appointments, treatments, onBack, onEdit, onDelete, onAddAppointment, onAddTreatment }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg transition">
          <ChevronLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h2 className="text-xl font-bold text-gray-900">Patient Details</h2>
      </div>

      {/* Patient Info Card */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{patient.name}</h3>
            <p className="text-gray-600">{patient.age} years • {patient.gender}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={onEdit} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition">
              <FileText className="w-5 h-5" />
            </button>
            <button onClick={onDelete} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition">
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          {patient.phone && (
            <div className="flex items-center gap-2 text-gray-700">
              <Phone className="w-4 h-4" />
              <span>{patient.phone}</span>
            </div>
          )}
          {patient.email && (
            <div className="flex items-center gap-2 text-gray-700">
              <Mail className="w-4 h-4" />
              <span>{patient.email}</span>
            </div>
          )}
          {patient.hunterType && (
            <div className="mt-2">
              <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-full font-medium">
                {patient.hunterType} Hunter
              </span>
            </div>
          )}
          {patient.medicalHistory && (
            <div className="mt-3 pt-3 border-t">
              <p className="font-medium text-gray-700 mb-1">Medical History:</p>
              <p className="text-gray-600">{patient.medicalHistory}</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={onAddAppointment}
          className="flex items-center justify-center gap-2 p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition"
        >
          <Calendar className="w-5 h-5" />
          <span className="font-medium">Schedule</span>
        </button>
        <button
          onClick={onAddTreatment}
          className="flex items-center justify-center gap-2 p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition"
        >
          <Activity className="w-5 h-5" />
          <span className="font-medium">Treatment</span>
        </button>
      </div>

      {/* Appointments */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <h3 className="font-bold text-gray-800 mb-3">Appointments</h3>
        {appointments.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-3">No appointments scheduled</p>
        ) : (
          <div className="space-y-2">
            {appointments.map(apt => (
              <div key={apt.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Calendar className="w-5 h-5 text-blue-600" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{apt.reason}</p>
                  <p className="text-xs text-gray-600">
                    {new Date(apt.date).toLocaleDateString()} at {apt.time}
                  </p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  apt.status === 'completed' ? 'bg-green-100 text-green-700' :
                  apt.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {apt.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Treatments */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <h3 className="font-bold text-gray-800 mb-3">Treatments</h3>
        {treatments.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-3">No treatments recorded</p>
        ) : (
          <div className="space-y-2">
            {treatments.map(treatment => (
              <div key={treatment.id} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-medium text-gray-900">{treatment.name}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    treatment.status === 'completed' ? 'bg-green-100 text-green-700' :
                    treatment.status === 'ongoing' ? 'bg-purple-100 text-purple-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {treatment.status}
                  </span>
                </div>
                <p className="text-xs text-gray-600">{treatment.description}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(treatment.date).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Appointments View
function AppointmentsView({ appointments, getPatientName, onAddAppointment, onEditAppointment, onDeleteAppointment }) {
  const sortedAppointments = [...appointments].sort((a, b) => {
    const dateCompare = b.date.localeCompare(a.date);
    return dateCompare !== 0 ? dateCompare : b.time.localeCompare(a.time);
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Appointments</h2>
        <button
          onClick={onAddAppointment}
          className="bg-emerald-600 text-white p-3 rounded-xl hover:bg-emerald-700 transition shadow-md"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <div className="space-y-3">
        {sortedAppointments.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-8 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">No appointments scheduled</p>
            <button
              onClick={onAddAppointment}
              className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition"
            >
              Schedule First Appointment
            </button>
          </div>
        ) : (
          sortedAppointments.map(apt => (
            <div key={apt.id} className="bg-white rounded-xl shadow-md p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900">{getPatientName(apt.patientId)}</h3>
                  <p className="text-sm text-gray-600 mt-1">{apt.reason}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  apt.status === 'completed' ? 'bg-green-100 text-green-700' :
                  apt.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {apt.status}
                </span>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t">
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(apt.date).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {apt.time}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onEditAppointment(apt)}
                    className="p-1 text-emerald-600 hover:bg-emerald-50 rounded transition"
                  >
                    <FileText className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteAppointment(apt.id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// Treatments View
function TreatmentsView({ treatments, getPatientName, onAddTreatment, onEditTreatment, onDeleteTreatment }) {
  const sortedTreatments = [...treatments].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Treatments</h2>
        <button
          onClick={onAddTreatment}
          className="bg-emerald-600 text-white p-3 rounded-xl hover:bg-emerald-700 transition shadow-md"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <div className="space-y-3">
        {sortedTreatments.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-8 text-center">
            <Activity className="w-16 h-16 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">No treatments recorded</p>
            <button
              onClick={onAddTreatment}
              className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition"
            >
              Add First Treatment
            </button>
          </div>
        ) : (
          sortedTreatments.map(treatment => (
            <div key={treatment.id} className="bg-white rounded-xl shadow-md p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900">{treatment.name}</h3>
                  <p className="text-sm text-emerald-600 font-medium mt-1">
                    {getPatientName(treatment.patientId)}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">{treatment.description}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  treatment.status === 'completed' ? 'bg-green-100 text-green-700' :
                  treatment.status === 'ongoing' ? 'bg-purple-100 text-purple-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {treatment.status}
                </span>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t">
                <span className="text-sm text-gray-600">
                  {new Date(treatment.date).toLocaleDateString()}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => onEditTreatment(treatment)}
                    className="p-1 text-emerald-600 hover:bg-emerald-50 rounded transition"
                  >
                    <FileText className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteTreatment(treatment.id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// Reusable Components
function StatCard({ icon: Icon, label, value, color, onClick }) {
  const colorClasses = {
    emerald: 'bg-emerald-100 text-emerald-700',
    blue: 'bg-blue-100 text-blue-700',
    purple: 'bg-purple-100 text-purple-700'
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition cursor-pointer"
    >
      <div className={`w-10 h-10 rounded-lg ${colorClasses[color]} flex items-center justify-center mb-2`}>
        <Icon className="w-6 h-6" />
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-600">{label}</p>
    </div>
  );
}

function NavButton({ icon: Icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex flex-col items-center gap-1 py-3 transition ${
        active ? 'text-emerald-600' : 'text-gray-500'
      }`}
    >
      <Icon className="w-6 h-6" />
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
}

function Modal({ children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {children}
      </div>
    </div>
  );
}

// Form Components
function PatientForm({ patient, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: patient?.name || '',
    age: patient?.age || '',
    gender: patient?.gender || 'Male',
    phone: patient?.phone || '',
    email: patient?.email || '',
    hunterType: patient?.hunterType || '',
    medicalHistory: patient?.medicalHistory || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900">
          {patient ? 'Edit Patient' : 'New Patient'}
        </h3>
        <button type="button" onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-lg">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Age *</label>
            <input
              type="number"
              required
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
            <select
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            >
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Hunter Type</label>
          <select
            value={formData.hunterType}
            onChange={(e) => setFormData({ ...formData, hunterType: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">Not a Hunter</option>
            <option value="Beast">Beast Hunter</option>
            <option value="Blacklist">Blacklist Hunter</option>
            <option value="Bounty">Bounty Hunter</option>
            <option value="Contract">Contract Hunter</option>
            <option value="Gourmet">Gourmet Hunter</option>
            <option value="Hacker">Hacker Hunter</option>
            <option value="Head">Head Hunter</option>
            <option value="Jackpot">Jackpot Hunter</option>
            <option value="Lost">Lost Hunter</option>
            <option value="Music">Music Hunter</option>
            <option value="Poacher">Poacher Hunter</option>
            <option value="Treasure">Treasure Hunter</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Medical History</label>
          <textarea
            value={formData.medicalHistory}
            onChange={(e) => setFormData({ ...formData, medicalHistory: e.target.value })}
            rows="3"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          Save
        </button>
      </div>
    </form>
  );
}

function AppointmentForm({ patients, appointment, preselectedPatientId, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    patientId: appointment?.patientId || preselectedPatientId || '',
    date: appointment?.date || new Date().toISOString().split('T')[0],
    time: appointment?.time || '09:00',
    reason: appointment?.reason || '',
    status: appointment?.status || 'scheduled'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900">
          {appointment ? 'Edit Appointment' : 'New Appointment'}
        </h3>
        <button type="button" onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-lg">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Patient *</label>
          <select
            required
            value={formData.patientId}
            onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">Select a patient</option>
            {patients.map(patient => (
              <option key={patient.id} value={patient.id}>{patient.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Time *</label>
            <input
              type="time"
              required
              value={formData.time}
              onChange={(e) => setFormData({ ...formData, time: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Reason *</label>
          <input
            type="text"
            required
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            placeholder="e.g., Nen ability checkup, injury treatment"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          >
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          Save
        </button>
      </div>
    </form>
  );
}

function TreatmentForm({ patients, treatment, preselectedPatientId, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    patientId: treatment?.patientId || preselectedPatientId || '',
    name: treatment?.name || '',
    description: treatment?.description || '',
    date: treatment?.date || new Date().toISOString().split('T')[0],
    status: treatment?.status || 'ongoing'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900">
          {treatment ? 'Edit Treatment' : 'New Treatment'}
        </h3>
        <button type="button" onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-lg">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Patient *</label>
          <select
            required
            value={formData.patientId}
            onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">Select a patient</option>
            {patients.map(patient => (
              <option key={patient.id} value={patient.id}>{patient.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Treatment Name *</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Nen recovery therapy, broken bone treatment"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows="3"
            placeholder="Treatment details, medications, notes..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
          <input
            type="date"
            required
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          >
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          Save
        </button>
      </div>
    </form>
  );
}