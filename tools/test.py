from tools.tavily_tool import tavily_search
from tools.flight_tool import search_flights
#
# res = tavily_search("Best places to visit in Nagpur")
#print(res)


res = search_flights("Plan a 7 days trip to Japan from Nagpur, India. I want to visit Tokyo, Kyoto, and Osaka. Please suggest the best flight options and prices.")
print(res)
