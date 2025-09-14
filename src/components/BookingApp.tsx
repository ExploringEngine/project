import React, { useState } from 'react';
import { Scissors, ArrowLeft, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StepIndicator } from './StepIndicator';
import { ServiceSelection } from './ServiceSelection';
import { Calendar } from './Calendar';
import { TimeSlotSelection } from './TimeSlotSelection';
import { BookingForm } from './BookingForm';
import { BookingConfirmation } from './BookingConfirmation';
import { useApp } from '../contexts/AppContext';
import { Database } from '../types/database';

type Service = Database['public']['Tables']['services']['Row'];

interface BookingStep {
  id: number;
  title: string;
  completed: boolean;
  active: boolean;
}

export const BookingApp: React.FC = () => {
  const { settings, isLoading } = useApp();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [completedBookingId, setCompletedBookingId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Check if app is active
  if (!settings?.is_active) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center max-w-md">
          <div className="bg-red-100 p-3 rounded-full w-16 h-16 mx-auto mb-4">
            <Scissors className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Service Temporarily Unavailable</h1>
          <p className="text-gray-600">We're currently not accepting new bookings. Please check back later.</p>
        </div>
      </div>
    );
  }

  const steps: BookingStep[] = [
    { id: 1, title: 'Service', completed: currentStep > 1, active: currentStep === 1 },
    { id: 2, title: 'Date', completed: currentStep > 2, active: currentStep === 2 },
    { id: 3, title: 'Time', completed: currentStep > 3, active: currentStep === 3 },
    { id: 4, title: 'Details', completed: currentStep > 4, active: currentStep === 4 },
    { id: 5, title: 'Confirm', completed: currentStep > 5, active: currentStep === 5 },
  ];

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service);
    setCurrentStep(2);
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setSelectedTime(null);
    setCurrentStep(3);
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setCurrentStep(4);
  };

  const handleBookingComplete = (bookingId: string) => {
    setCompletedBookingId(bookingId);
    setCurrentStep(5);
  };

  const handleNewBooking = () => {
    setCurrentStep(1);
    setSelectedService(null);
    setSelectedDate(null);
    setSelectedTime(null);
    setCompletedBookingId(null);
  };

  const handleBackStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const canGoBack = currentStep > 1 && currentStep < 5;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Scissors className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{settings?.business_name || 'Classic Cuts'}</h1>
                <p className="text-sm text-gray-600">Professional Barbershop</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {canGoBack && (
                <button
                  onClick={handleBackStep}
                  className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              )}
              
              <Link
                to="/login"
                className="flex items-center space-x-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span>Staff Login</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {currentStep < 5 && <StepIndicator steps={steps} />}
        
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
          {currentStep === 1 && (
            <ServiceSelection
              selectedService={selectedService}
              onServiceSelect={handleServiceSelect}
            />
          )}
          
          {currentStep === 2 && (
            <Calendar
              selectedDate={selectedDate}
              onDateSelect={handleDateSelect}
            />
          )}
          
          {currentStep === 3 && selectedDate && (
            <TimeSlotSelection
              selectedDate={selectedDate}
              selectedTime={selectedTime}
              onTimeSelect={handleTimeSelect}
            />
          )}
          
          {currentStep === 4 && selectedService && selectedDate && selectedTime && (
            <BookingForm
              service={selectedService}
              date={selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
              time={selectedTime}
              onBookingComplete={handleBookingComplete}
            />
          )}
          
          {currentStep === 5 && completedBookingId && (
            <BookingConfirmation
              bookingId={completedBookingId}
              onNewBooking={handleNewBooking}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Scissors className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold">{settings?.business_name || 'Classic Cuts'}</span>
          </div>
          <p className="text-gray-400 mb-4">
            Professional haircuts and grooming services since 1985
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-2 sm:space-y-0 sm:space-x-6 text-sm text-gray-400">
            <span>📞 050-123-4567</span>
            <span>📍 123 Dizengoff Street, Tel Aviv</span>
            <span>🕐 Sun-Thu: 8AM-6PM, Fri: 8AM-2PM</span>
          </div>
        </div>
      </footer>
    </div>
  );
};