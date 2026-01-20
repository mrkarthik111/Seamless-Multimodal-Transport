import React, { useState, useEffect } from 'react';
import { Star, Send, MessageCircle, ThumbsUp, ThumbsDown, User, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

interface FeedbackData {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
  transportMode: string;
  helpful: number;
  notHelpful: number;
}

// Persistent feedback storage functions
const getFeedbackFromStorage = (): FeedbackData[] => {
  try {
    const storedFeedback = localStorage.getItem('transit_feedback');
    if (storedFeedback) {
      return JSON.parse(storedFeedback);
    }
  } catch (error) {
    console.error('Error loading feedback from storage:', error);
  }
  
  // Return default feedback if nothing in storage
  return [
    {
      id: '1',
      userName: 'Rajesh Kumar',
      rating: 5,
      comment: 'Excellent service! The metro was on time and very clean. The booking process through TransitHub was seamless.',
      date: '2024-01-15',
      transportMode: 'Metro',
      helpful: 12,
      notHelpful: 1,
    },
    {
      id: '2',
      userName: 'Priya Sharma',
      rating: 4,
      comment: 'Good bus service, but could be more frequent during peak hours. The app made it easy to track the bus location.',
      date: '2024-01-14',
      transportMode: 'Bus',
      helpful: 8,
      notHelpful: 2,
    },
    {
      id: '3',
      userName: 'Amit Singh',
      rating: 5,
      comment: 'Amazing train journey! Vande Bharat Express was comfortable and fast. Highly recommend for long distance travel.',
      date: '2024-01-13',
      transportMode: 'Train',
      helpful: 15,
      notHelpful: 0,
    },
    {
      id: '4',
      userName: 'Sneha Patel',
      rating: 3,
      comment: 'Auto rickshaw service was okay. Driver was friendly but took a longer route. Fair pricing though.',
      date: '2024-01-12',
      transportMode: 'Auto',
      helpful: 5,
      notHelpful: 3,
    },
    {
      id: '5',
      userName: 'Vikash Yadav',
      rating: 4,
      comment: 'Bike sharing is a great eco-friendly option. Easy to unlock with QR code. More stations needed in residential areas.',
      date: '2024-01-11',
      transportMode: 'Bike',
      helpful: 9,
      notHelpful: 1,
    },
  ];
};

const saveFeedbackToStorage = (feedbacks: FeedbackData[]) => {
  try {
    localStorage.setItem('transit_feedback', JSON.stringify(feedbacks));
  } catch (error) {
    console.error('Error saving feedback to storage:', error);
  }
};

export const FeedbackSection: React.FC = () => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [userName, setUserName] = useState('');
  const [transportMode, setTransportMode] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [feedbacks, setFeedbacks] = useState<FeedbackData[]>([]);

  // Load feedback from localStorage on component mount
  useEffect(() => {
    const storedFeedbacks = getFeedbackFromStorage();
    setFeedbacks(storedFeedbacks);
  }, []);

  // Save feedback to localStorage whenever feedbacks change
  useEffect(() => {
    if (feedbacks.length > 0) {
      saveFeedbackToStorage(feedbacks);
    }
  }, [feedbacks]);

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!userName.trim() || !comment.trim() || rating === 0 || !transportMode) {
      alert('Please fill in all fields and provide a rating');
      return;
    }

    const newFeedback: FeedbackData = {
      id: Date.now().toString(),
      userName: userName.trim(),
      rating,
      comment: comment.trim(),
      date: new Date().toISOString().split('T')[0],
      transportMode,
      helpful: 0,
      notHelpful: 0,
    };

    const updatedFeedbacks = [newFeedback, ...feedbacks];
    setFeedbacks(updatedFeedbacks);
    
    // Reset form
    setRating(0);
    setHoverRating(0);
    setComment('');
    setUserName('');
    setTransportMode('');
    setShowForm(false);
    
    // Show success message
    setTimeout(() => {
      alert('✅ Thank you for your feedback! Your review has been submitted successfully and will persist across sessions.');
    }, 100);
  };

  const handleHelpfulVote = (feedbackId: string, isHelpful: boolean) => {
    const updatedFeedbacks = feedbacks.map(feedback => {
      if (feedback.id === feedbackId) {
        return {
          ...feedback,
          helpful: isHelpful ? feedback.helpful + 1 : feedback.helpful,
          notHelpful: !isHelpful ? feedback.notHelpful + 1 : feedback.notHelpful,
        };
      }
      return feedback;
    });
    
    setFeedbacks(updatedFeedbacks);
  };

  const renderStars = (currentRating: number, interactive: boolean = false) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type={interactive ? "button" : undefined}
            onClick={interactive ? () => setRating(star) : undefined}
            onMouseEnter={interactive ? () => setHoverRating(star) : undefined}
            onMouseLeave={interactive ? () => setHoverRating(0) : undefined}
            className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-all duration-200`}
            disabled={!interactive}
          >
            <Star
              className={`w-5 h-5 ${
                star <= (interactive ? (hoverRating || rating) : currentRating)
                  ? 'text-yellow-400 fill-current'
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  const getAverageRating = () => {
    if (feedbacks.length === 0) return 0;
    const total = feedbacks.reduce((sum, feedback) => sum + feedback.rating, 0);
    return (total / feedbacks.length).toFixed(1);
  };

  const getRatingDistribution = () => {
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    feedbacks.forEach(feedback => {
      distribution[feedback.rating as keyof typeof distribution]++;
    });
    return distribution;
  };

  const distribution = getRatingDistribution();

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">User Feedback & Reviews</h2>
        <p className="text-gray-600">Share your experience and help improve our transport services</p>
        <div className="mt-2 text-sm text-blue-600 bg-blue-50 inline-block px-3 py-1 rounded-full">
          💾 All feedback is saved permanently - survives logout/login
        </div>
      </div>

      {/* Overall Rating Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600 mb-2">{getAverageRating()}</div>
            <div className="flex justify-center mb-2">
              {renderStars(parseFloat(getAverageRating()))}
            </div>
            <p className="text-gray-600">Based on {feedbacks.length} reviews</p>
          </div>
          
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((stars) => (
              <div key={stars} className="flex items-center space-x-2">
                <span className="text-sm text-gray-600 w-8">{stars}★</span>
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${feedbacks.length > 0 ? (distribution[stars as keyof typeof distribution] / feedbacks.length) * 100 : 0}%`
                    }}
                  ></div>
                </div>
                <span className="text-sm text-gray-600 w-8">{distribution[stars as keyof typeof distribution]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Review Button */}
      <div className="text-center">
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-primary-700 hover:to-secondary-700 transition-all duration-200 flex items-center mx-auto"
        >
          <MessageCircle className="w-5 h-5 mr-2" />
          {showForm ? 'Cancel Review' : 'Write a Review'}
        </button>
      </div>

      {/* Feedback Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-lg p-6 animate-fade-in">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Share Your Experience</h3>
          
          <form onSubmit={handleSubmitFeedback} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Enter your name"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Transport Mode <span className="text-red-500">*</span>
                </label>
                <select
                  value={transportMode}
                  onChange={(e) => setTransportMode(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                >
                  <option value="">Select transport mode</option>
                  <option value="Metro">Metro</option>
                  <option value="Bus">Bus</option>
                  <option value="Train">Train</option>
                  <option value="Auto">Auto Rickshaw</option>
                  <option value="Bike">Bike</option>
                  <option value="Taxi">Taxi</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rating <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center space-x-2">
                {renderStars(rating, true)}
                <span className="text-sm text-gray-600 ml-2">
                  {rating > 0 && (
                    <>
                      {rating === 1 && 'Poor'}
                      {rating === 2 && 'Fair'}
                      {rating === 3 && 'Good'}
                      {rating === 4 && 'Very Good'}
                      {rating === 5 && 'Excellent'}
                    </>
                  )}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Review <span className="text-red-500">*</span>
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Share your experience with this transport service..."
                required
              />
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-sm text-green-800">
                💾 <strong>Persistent Storage:</strong> Your feedback will be saved permanently and remain visible even after logout/login.
              </p>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-green-700 hover:to-blue-700 transition-all duration-200 flex items-center justify-center"
            >
              <Send className="w-5 h-5 mr-2" />
              Submit Review
            </button>
          </form>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-900">Recent Reviews</h3>
          <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
            {feedbacks.length} total reviews
          </div>
        </div>
        
        {feedbacks.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">No Reviews Yet</h4>
            <p className="text-gray-600">Be the first to share your transport experience!</p>
          </div>
        ) : (
          feedbacks.map((feedback) => (
            <div key={feedback.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow duration-200">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                    {feedback.userName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{feedback.userName}</h4>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(feedback.date).toLocaleDateString()}</span>
                      <span>•</span>
                      <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-xs font-medium">
                        {feedback.transportMode}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-1">
                  {renderStars(feedback.rating)}
                </div>
              </div>

              <p className="text-gray-700 mb-4 leading-relaxed">{feedback.comment}</p>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => handleHelpfulVote(feedback.id, true)}
                    className="flex items-center space-x-1 text-sm text-gray-600 hover:text-green-600 transition-colors"
                  >
                    <ThumbsUp className="w-4 h-4" />
                    <span>Helpful ({feedback.helpful})</span>
                  </button>
                  <button
                    onClick={() => handleHelpfulVote(feedback.id, false)}
                    className="flex items-center space-x-1 text-sm text-gray-600 hover:text-red-600 transition-colors"
                  >
                    <ThumbsDown className="w-4 h-4" />
                    <span>Not Helpful ({feedback.notHelpful})</span>
                  </button>
                </div>
                
                <div className="text-xs text-gray-500">
                  {feedback.helpful + feedback.notHelpful} people found this review helpful
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Call to Action */}
      <div className="bg-gradient-to-r from-accent-500 to-accent-600 rounded-2xl p-6 text-white text-center">
        <h3 className="text-xl font-semibold mb-2">Help Us Improve!</h3>
        <p className="mb-4">Your feedback helps us provide better transport services for everyone.</p>
        <div className="flex justify-center space-x-6 text-sm">
          <div className="flex items-center">
            <Star className="w-4 h-4 mr-1 text-yellow-300" />
            <span>Rate your experience</span>
          </div>
          <div className="flex items-center">
            <MessageCircle className="w-4 h-4 mr-1" />
            <span>Share detailed feedback</span>
          </div>
          <div className="flex items-center">
            <ThumbsUp className="w-4 h-4 mr-1" />
            <span>Help other travelers</span>
          </div>
        </div>
        <div className="mt-3 text-sm bg-white bg-opacity-20 rounded-lg p-2">
          💾 All reviews are permanently stored and survive logout/login cycles
        </div>
      </div>
    </motion.div>
  );
};