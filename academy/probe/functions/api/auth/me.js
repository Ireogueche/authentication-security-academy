
import {
  getCurrentCustomer
} from "../../_utils/auth.js";

export async function onRequestGet({ request, env }) {
  try {
    const customer = await getCurrentCustomer(request, env);

    if (!customer) {
      return Response.json(
        {
          success: false,
          authenticated: false,
          message: "Please sign in to continue."
        },
        { status: 401 }
      );
    }

    return Response.json({
      success: true,
      authenticated: true,
      customer: {
        id: customer.id,
        fullName: customer.full_name,
        email: customer.email,
        address: customer.address,
        city: customer.city,
        state: customer.state
      }
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: "Unable to verify your session."
      },
      { status: 500 }
    );
  }
}

