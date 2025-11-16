import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Activity, Target, Dumbbell, Flame, ChevronRight, Edit2, Check, X } from 'lucide-react';

const Dashboard = ({
  todaySteps,
  addSteps,
  setSteps, // New prop for setting steps directly
  totalCalories,
  weeklyWorkouts,
  goalData,
  getRecommendedWorkouts,
  startWorkout,
  generateAIWorkouts,
  isGenerating,
  aiWorkouts,
}) => {
  const [isEditingSteps, setIsEditingSteps] = useState(false);
  const [stepInput, setStepInput] = useState('');

  // Calculate calories from steps (1000 steps ≈ 40 calories)
  const stepsCalories = Math.round(((todaySteps || 0) / 1000) * 40);

  const handleEditSteps = () => {
    setStepInput((todaySteps || 0).toString());
    setIsEditingSteps(true);
  };

  const handleSaveSteps = () => {
    const newSteps = parseInt(stepInput) || 0;
    if (newSteps >= 0 && newSteps <= 50000) {
      setSteps(newSteps);
      setIsEditingSteps(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditingSteps(false);
    setStepInput('');
  };

  const handleAddSteps = (steps) => {
    addSteps(steps);
  };

  return (
    <div className="space-y-6">
      {/* Feature 2: Step Counter & Calorie Tracking */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <Activity className="w-8 h-8" />
            <div className="flex gap-2">
              {!isEditingSteps && (
                <>
                  <button 
                    onClick={() => handleAddSteps(1000)}
                    className="bg-white bg-opacity-20 hover:bg-opacity-30 px-3 py-1 rounded-lg text-sm transition"
                  >
                    +1000
                  </button>
                  <button 
                    onClick={handleEditSteps}
                    className="bg-white bg-opacity-20 hover:bg-opacity-30 px-2 py-1 rounded-lg text-sm transition"
                    title="Edit steps manually"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
          
          <p className="text-sm opacity-90 mb-1">Today Steps</p>
          
          {isEditingSteps ? (
            <div className="flex items-center gap-2 mb-2">
              <input
                type="number"
                value={stepInput}
                onChange={(e) => setStepInput(e.target.value)}
                className="bg-white bg-opacity-20 text-white text-2xl font-bold rounded-lg px-3 py-1 w-32 focus:outline-none focus:ring-2 focus:ring-white"
                placeholder="0"
                autoFocus
              />
              <button 
                onClick={handleSaveSteps}
                className="bg-green-500 hover:bg-green-600 p-2 rounded-lg transition"
                title="Save"
              >
                <Check className="w-5 h-5" />
              </button>
              <button 
                onClick={handleCancelEdit}
                className="bg-red-500 hover:bg-red-600 p-2 rounded-lg transition"
                title="Cancel"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <p className="text-3xl font-bold">{todaySteps.toLocaleString()}</p>
          )}
          
          <p className="text-xs mt-2 opacity-75">Goal: 10,000 steps</p>
          <p className="text-xs mt-1 opacity-75">≈ {stepsCalories} calories burned</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 text-white">
          <Flame className="w-8 h-8 mb-4" />
          <p className="text-sm opacity-90 mb-1">Calories Burned</p>
          <p className="text-3xl font-bold">{totalCalories + stepsCalories}</p>
          <p className="text-xs mt-2 opacity-75">This week (workouts + steps)</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white">
          <Activity className="w-8 h-8 mb-4" />
          <p className="text-sm opacity-90 mb-1">Workouts</p>
          <p className="text-3xl font-bold">{weeklyWorkouts}</p>
          <p className="text-xs mt-2 opacity-75">This week</p>
        </div>
      </div>

      {/* Feature 4: Goal Setting (Visualization) */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
          <Target className="w-5 h-5 mr-2 text-blue-500" />
          Daily Step Goal
        </h2>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={goalData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {goalData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-blue-600">{Math.round((todaySteps / 10000) * 100)}%</p>
            <p className="text-sm text-gray-500 mt-1">Complete</p>
          </div>
        </div>
      </div>

      {/* Feature 1: Workout Recommendation */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
          <Dumbbell className="w-5 h-5 mr-2 text-blue-500" />
          Recommended for You
        </h2>
        <div className="space-y-3">
          {getRecommendedWorkouts().slice(0, 3).map(workout => (
            <div
              key={workout.id}
              className="border border-gray-200 rounded-xl p-4 hover:border-blue-300 hover:shadow-md transition cursor-pointer"
              onClick={() => startWorkout(workout)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">{workout.name}</h3>
                  <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                    <span className="flex items-center">
                      <Activity className="w-4 h-4 mr-1" />
                      {workout.duration} min
                    </span>
                    <span className="flex items-center">
                      <Flame className="w-4 h-4 mr-1" />
                      {workout.calories} cal
                    </span>
                    <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-medium capitalize">
                      {workout.type}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </div>
          ))}
        </div>
        
        <button
          onClick={generateAIWorkouts}
          disabled={isGenerating}
          className="w-full mt-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50 flex items-center justify-center"
        >
          {isGenerating ? (
            <>
              <span className="animate-spin mr-2">⚡</span>
              AI Generating Your Perfect Workout...
            </>
          ) : (
            <>
              <span className="mr-2">🤖</span>
              Generate AI-Powered Workouts
            </>
          )}
        </button>
      </div>
      
      {aiWorkouts.length > 0 && (
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <span className="mr-2">🤖</span>
            AI-Generated Custom Workouts
          </h2>
          <div className="space-y-3">
            {aiWorkouts.map((workout, idx) => (
              <div
                key={`ai-${idx}`}
                className="bg-white border-2 border-purple-200 rounded-xl p-4 hover:border-purple-400 hover:shadow-md transition cursor-pointer"
                onClick={() => startWorkout({...workout, id: `ai-${idx}`})}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center">
                      <h3 className="font-semibold text-gray-800">{workout.name}</h3>
                      <span className="ml-2 px-2 py-1 bg-purple-100 text-purple-600 rounded-full text-xs font-medium">
                        AI
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                      <span className="flex items-center">
                        <Activity className="w-4 h-4 mr-1" />
                        {workout.duration} min
                      </span>
                      <span className="flex items-center">
                        <Flame className="w-4 h-4 mr-1" />
                        {workout.calories} cal
                      </span>
                      <span className="px-2 py-1 bg-pink-50 text-pink-600 rounded-full text-xs font-medium capitalize">
                        {workout.type}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-purple-400" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;