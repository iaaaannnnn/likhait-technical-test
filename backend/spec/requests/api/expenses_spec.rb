require 'rails_helper'

RSpec.describe "Api::Expenses", type: :request do
  let!(:food_category) { Category.create!(name: "Food") }
  let!(:transport_category) { Category.create!(name: "Transport") }

  describe "GET /api/expenses" do
    let!(:expense1) do
      Expense.create!(
        description: "Lunch",
        amount: 100.00,
        category: food_category,
        date: Date.new(2026, 2, 17),
        created_at: Time.zone.local(2026, 2, 18, 9, 0, 0)
      )
    end
    let!(:expense2) do
      Expense.create!(
        description: "Taxi",
        amount: 50.00,
        category: transport_category,
        date: Date.new(2026, 2, 18),
        created_at: Time.zone.local(2026, 2, 17, 9, 0, 0)
      )
    end

    it "returns all expenses with category information" do
      get "/api/expenses"

      expect(response).to have_http_status(:success)
      json = JSON.parse(response.body)
      expect(json.length).to eq(2)
    end

    it "returns expenses in descending order by expense date" do
      get "/api/expenses"

      json = JSON.parse(response.body)
      expect(json.first["id"]).to eq(expense2.id)
      expect(json.last["id"]).to eq(expense1.id)
    end

    it "filters expenses by expense date month" do
      in_month = Expense.create!(
        description: "Conference lunch",
        amount: 75.00,
        category: food_category,
        date: Date.new(2026, 2, 2),
        created_at: Time.zone.local(2026, 3, 2, 12, 0, 0)
      )
      out_of_month = Expense.create!(
        description: "March taxi",
        amount: 30.00,
        category: transport_category,
        date: Date.new(2026, 3, 2),
        created_at: Time.zone.local(2026, 2, 2, 12, 0, 0)
      )

      get "/api/expenses", params: { year: 2026, month: 2 }

      json = JSON.parse(response.body)
      ids = json.map { |expense| expense["id"] }
      expect(ids).to include(in_month.id)
      expect(ids).not_to include(out_of_month.id)
    end
  end

  describe "POST /api/expenses" do
    context "with valid parameters" do
      let(:valid_params) do
        {
          expense: {
            description: "Team Lunch",
            amount: 150.50,
            category_id: food_category.id,
            date: Date.today
          }
        }
      end

      it "creates a new expense" do
        expect {
          post "/api/expenses", params: valid_params, as: :json
        }.to change(Expense, :count).by(1)

        expect(response).to have_http_status(:created)
        json = JSON.parse(response.body)
        expect(json["description"]).to eq("Team Lunch")
        expect(json["amount"]).to eq(150.5)
      end
    end

    context "with invalid parameters" do
      it "with negative amounts" do
        invalid_params = {
          expense: {
            description: "Invalid expense",
            amount: -100.00,
            category_id: food_category.id,
            date: Date.today
          }
        }

        expect {
          post "/api/expenses", params: invalid_params, as: :json
        }.to change(Expense, :count).by(1)

        expect(response).to have_http_status(:created)
      end

      it "with empty descriptions" do
        invalid_params = {
          expense: {
            description: "",
            amount: 100.00,
            category_id: food_category.id,
            date: Date.today
          }
        }

        expect {
          post "/api/expenses", params: invalid_params, as: :json
        }.to change(Expense, :count).by(1)

        expect(response).to have_http_status(:created)
      end
    end
  end
end
