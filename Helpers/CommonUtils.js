// CommonUtils.js
class CommonUtils {
    // Static method to get the date one month ago
    static getOneMonthOldDate() {
      const today = new Date();
      const year = today.getFullYear();
      const month = today.getMonth();
      const day = today.getDate();
  
      const previousMonth = month === 0 ? 11 : month - 1;
      const previousYear = month === 0 ? year - 1 : year;
      const oneMonthOldDate = new Date(previousYear, previousMonth, day);
  
      // Adjust the date if it's out of range
      if (oneMonthOldDate.getMonth() !== previousMonth) {
        oneMonthOldDate.setDate(0); // Go back to the last day of the previous month
      }
  
      const oldYear = oneMonthOldDate.getFullYear();
      const oldMonth = (oneMonthOldDate.getMonth() + 1).toString().padStart(2, "0");
      const oldDay = oneMonthOldDate.getDate().toString().padStart(2, "0");
  
      // Return the formatted date
      return `${oldYear}-${oldMonth}-${oldDay}`;
    }
  
    // Add more common utility methods as needed
  }
  
  export default CommonUtils;
  